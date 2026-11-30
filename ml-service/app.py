import os
import io
import json
import base64
import urllib.request
import urllib.error
from flask import Flask, request, jsonify
from flask_cors import CORS
from preprocess import EXPECTED_FEATURES
from predict import predict_risk, get_model

try:
    import speech_recognition as sr
    from speech_recognition.recognizers import google as sr_google
except ImportError:
    sr = None
    sr_google = None

app = Flask(__name__)
CORS(app)

@app.route('/', methods=['GET'])
def root():
    return jsonify({
        "service": "AI Based Disease Prediction ML Microservice",
        "status": "online",
        "expected_features": EXPECTED_FEATURES,
        "endpoints": {
            "health": "/health",
            "features": "/features",
            "predict": "/predict (POST)"
        }
    })

@app.route('/health', methods=['GET'])
def health():
    try:
        model, model_name = get_model()
        return jsonify({
            "status": "healthy",
            "model_loaded": True,
            "model_name": model_name
        }), 200
    except Exception as e:
        return jsonify({
            "status": "model_missing",
            "model_loaded": False,
            "error": str(e),
            "hint": "Run train_model.py to generate models."
        }), 200

@app.route('/features', methods=['GET'])
def get_features():
    return jsonify({
        "features": EXPECTED_FEATURES,
        "description": "Binary features representing symptom presence (1 = Present, 0 = Absent)"
    }), 200

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json(force=True, silent=True)
        if not data:
            return jsonify({
                "success": False,
                "error": "Invalid JSON payload provided"
            }), 400

        result = predict_risk(data)

        return jsonify({
            "success": True,
            "prediction": result["prediction"],
            "riskLevel": result["riskLevel"],
            "probability": result["probability"],
            "modelUsed": result["modelUsed"],
            "featuresEvaluated": result["featuresEvaluated"],
            "disclaimer": "AI-based preliminary risk indication only. NOT a certified medical diagnosis."
        }), 200

    except FileNotFoundError as fnf:
        return jsonify({
            "success": False,
            "error": "ML model has not been trained yet. Please execute train_model.py.",
            "details": str(fnf)
        }), 503
    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Prediction inference failed",
            "details": str(e)
        }), 500


@app.route('/transcribe', methods=['POST'])
def transcribe_audio():
    """
    Transcribe WAV audio (base64 PCM WAV) into Hindi/English/Hinglish text
    using raw 16kHz L16 PCM frames (avoids flac-win32.exe Windows DLL issues).
    """
    if sr is None or sr_google is None:
        return jsonify({
            "success": False,
            "error": "SpeechRecognition package not installed in ml-service"
        }), 503

    try:
        data = request.get_json(force=True, silent=True) or {}
        audio_b64 = data.get('audioBase64') or data.get('audio')
        lang = data.get('language') or 'auto'

        if not audio_b64 or not isinstance(audio_b64, str):
            return jsonify({"success": False, "error": "Missing audioBase64 payload"}), 400

        if ',' in audio_b64:
            audio_b64 = audio_b64.split(',', 1)[1]

        wav_bytes = base64.b64decode(audio_b64)
        recognizer = sr.Recognizer()

        with sr.AudioFile(io.BytesIO(wav_bytes)) as source:
            audio_data = recognizer.record(source)

        pcm_l16 = audio_data.get_raw_data(convert_rate=16000, convert_width=2)

        if lang in ('hi', 'hi-IN'):
            langs_to_try = ['hi-IN', 'en-IN']
        elif lang in ('en', 'en-IN', 'en-US'):
            langs_to_try = ['en-IN', 'hi-IN']
        else:
            langs_to_try = ['hi-IN', 'en-IN']

        transcript_text = ""
        used_lang = langs_to_try[0]
        parser = sr_google.OutputParser(show_all=False, with_confidence=False)

        for code in langs_to_try:
            try:
                url = sr_google.create_request_builder(
                    endpoint=sr_google.ENDPOINT,
                    key=None,
                    language=code,
                    filter_level=0
                ).build_url()
                req = urllib.request.Request(
                    url,
                    data=pcm_l16,
                    headers={'Content-Type': 'audio/l16; rate=16000'}
                )
                with urllib.request.urlopen(req, timeout=12) as resp:
                    raw_body = resp.read().decode('utf-8', errors='replace')
                transcript_text = parser.parse(raw_body)
                used_lang = code
                if transcript_text:
                    break
            except sr.UnknownValueError:
                continue
            except (urllib.error.URLError, sr.RequestError) as re_err:
                return jsonify({
                    "success": False,
                    "error": f"Speech recognition service unreachable: {re_err}"
                }), 502

        if not transcript_text:
            return jsonify({
                "success": False,
                "code": "NO_SPEECH_RECOGNIZED",
                "error": "Could not recognize clear speech in audio. Please speak a bit louder and clearer."
            }), 422

        return jsonify({
            "success": True,
            "transcript": transcript_text,
            "language": "hi" if used_lang.startswith("hi") else "en",
            "engine": "Python SpeechRecognition (L16 PCM)"
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Audio transcription failed: {str(e)}"
        }), 500


if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f"Starting ML Microservice on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=False)
