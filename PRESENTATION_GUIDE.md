# Final Year Project Presentation Guide & Demo Script
## Project: AI Disease Prediction and Doctor Recommendation System

---

## 1. Quick One-Click Setup (Before Demo)

1. **Start MongoDB** (Make sure local MongoDB or Atlas is running).
2. Open terminal in project root or double-click:
   ```cmd
   .\run_project.bat
   ```
3. All 3 services will start automatically:
   - **Frontend UI:** http://localhost:5173
   - **Backend API:** http://localhost:5000
   - **ML Microservice:** http://localhost:5001

> **Note:** If demo data is missing or fresh database is needed, open terminal in `backend/` and run:
> ```cmd
> npm run seed
> ```

---

## 2. Pre-seeded Demo Accounts

| Role | Email | Password | Hospital & Location |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@medai.com` | `patient123` | Patient Demo Account |
| **Admin** | `admin@medai.com` | `admin123` | System Analytics & Administration |
| **General Physician** | `dr.pradeep@medai.com` | `doctor123` | Yashoda Super Speciality Hospital, Nehru Nagar, Ghaziabad (1.2 km) |
| **General Physician** | `dr.bansal@medai.com` | `doctor123` | Sarvodaya Hospital, Kavi Nagar, Ghaziabad (1.0 km) |
| **Hematologist** | `dr.rahul@medai.com` | `doctor123` | Fortis Hospital, Sector 62, Noida / Ghaziabad Border (9.7 km) |
| **Hematologist** | `dr.vivek@medai.com` | `doctor123` | Max Super Speciality Hospital, Vaishali, Ghaziabad (11.6 km) |
| **Oncologist** | `dr.dinesh@medai.com` | `doctor123` | Sarvodaya Cancer Institute, Kavi Nagar, Ghaziabad (1.0 km) |
| **Pathologist** | `dr.archana@medai.com` | `doctor123` | Yashoda Diagnostic & Research Center, Nehru Nagar, Ghaziabad (1.1 km) |
| **Cardiologist** | `dr.ajaykaul@medai.com` | `doctor123` | Narendra Mohan Hospital & Heart Centre, Mohan Nagar, Ghaziabad (6.6 km) |
| **Pulmonologist** | `dr.rajeshgupta@medai.com` | `doctor123` | Shanti Gopal Hospital, Indirapuram, Ghaziabad (8.6 km) |
| **Neurologist** | `dr.manish@medai.com` | `doctor123` | Max Super Speciality Hospital, Vaishali, Ghaziabad (11.7 km) |
| **Orthopedic** | `dr.akhilesh@medai.com` | `doctor123` | Vrinda Hospital, Crossings Republik, Ghaziabad (4.8 km) |
| **Dermatologist** | `dr.deepali@medai.com` | `doctor123` | Skin & Cosmetology Centre, Indirapuram, Ghaziabad (8.2 km) |
| **Lucknow Cardiologist** | `dr.naveengarg@medai.com` | `doctor123` | SGPGI, Raebareli Road, Lucknow |
| **Lucknow Physician** | `dr.kgupta@medai.com` | `doctor123` | Apollomedics Super Speciality Hospital, Lucknow |
| **Kanpur Cardiologist** | `dr.sksinha@medai.com` | `doctor123` | Regency Hospital, Sarvodaya Nagar, Kanpur |
| **Kanpur Physician** | `dr.rksachan@medai.com` | `doctor123` | Rama Hospital & Research Centre, Kalyanpur, Kanpur |
| **Varanasi Physician** | `dr.dharmendra@medai.com` | `doctor123` | Apex Super Speciality Hospital, DLW Road, Varanasi |
| **Varanasi Cardiologist** | `dr.sksingh.bhu@medai.com` | `doctor123` | Sir Sunderlal Hospital, IMS-BHU, Varanasi |
| **Prayagraj Physician** | `dr.rajeshsrivastava@medai.com` | `doctor123` | United Medicity Super Speciality Hospital, Prayagraj |
| **Agra Cardiologist** | `dr.himanshuyadav@medai.com` | `doctor123` | Pushpanjali Hospital & Research Centre, Agra |
| **Meerut Cardiologist** | `dr.sanjeevsaxena@medai.com` | `doctor123` | Anand Hospital, Garh Road, Meerut |
| **Gorakhpur Physician** | `dr.surendrakumar@medai.com` | `doctor123` | AIIMS Gorakhpur, Kunraghat, Gorakhpur |

---

## 3. Step-by-Step Live Demo Script (5-Minute Walkthrough)

### Step 1: Project Architecture Explanation (30 Seconds)
- **Talking Point:** *"Our system uses a 3-tier micro-application architecture: React.js Vite frontend for responsive UI, Node.js + Express backend with MongoDB for database management, and a dedicated Flask Python microservice running trained Machine Learning models."*

### Step 2: Patient Flow & ML Symptom Prediction (1.5 Minutes)
1. Open http://localhost:5173 and Login as **Patient**:
   - Email: `patient@medai.com`
   - Password: `patient123`
2. Click **"Check Symptoms / New Prediction"**.
3. Select symptoms (e.g. **Fever**, **Bone Pain**, **Easy Bruising**).
4. Click **"Generate AI Risk Assessment"**.
5. **Show Examiner:**
   - Real-time ML Prediction Result ($P \ge 0.70$ $\rightarrow$ **HIGH RISK**).
   - Recommended Specialist Tier (e.g. **Hematologist**).
   - Model confidence metrics and breakdown.

### Step 3: Specialist Doctor Recommendation & Booking (1 Minute)
1. Click **"View Recommended Doctors"** right from the prediction report.
2. Select **Dr. Sarah Jenkins (Hematologist)**.
3. Pick a slot (e.g. **10:00 AM**) and click **"Confirm Appointment Booking"**.
4. Show instant confirmation and appointment status.

### Step 4: Doctor Portal & Clinical Notes (1 Minute)
1. Logout and Login as **Doctor**:
   - Email: `dr.sarah@medai.com`
   - Password: `doctor123`
2. Show **Doctor Dashboard** with the newly booked patient appointment in the queue.
3. Click **"Consult / Complete Appointment"**.
4. Type prescription/clinical note (e.g., *"Advised Complete Blood Count (CBC) test"*).
5. Click **"Save Consultation Record"**.

### Step 5: Admin Analytics & Oversight (1 Minute)
1. Logout and Login as **Admin**:
   - Email: `admin@medai.com`
   - Password: `admin123`
2. Show **Analytics Dashboard**:
   - Total Patients, Total Doctors, Completed Appointments counters.
   - Risk distribution charts (Low vs Medium vs High risk breakdowns).
   - System usage & specialist demand analytics.

---

## 4. Frequently Asked Questions by Examiners (Viva Cheat Sheet)

### Q1: What Machine Learning algorithms are used and why?
- **Answer:** We implemented and benchmarked 3 algorithms in Scikit-Learn:
  1. **Multinomial Naive Bayes:** Fast baseline for probabilistic symptom matching.
  2. **Logistic Regression:** Provides calibrated probability scores ($P$) for precise risk thresholding.
  3. **Random Forest:** Ensemble of decision trees handling non-linear symptom co-occurrences.

### Q2: How is the Risk level calculated?
- **Answer:** Based on predicted probability score ($P$) from the ML pipeline:
  - $P < 0.35$: **LOW RISK** $\rightarrow$ General Physician
  - $0.35 \le P < 0.70$: **MEDIUM RISK** $\rightarrow$ Pathologist / General Physician
  - $P \ge 0.70$: **HIGH RISK** $\rightarrow$ Hematologist / Specialist

### Q3: How do the Frontend, Backend, and ML service communicate?
- **Answer:** Frontend communicates with Node.js Backend via REST APIs using Axios with JWT Authentication. When a patient submits symptoms, Node.js forwards the binary symptom array to the Flask Python ML service on port `5001`, gets the JSON prediction result, saves it in MongoDB, and returns it to the React UI.

### Q4: Is this a replacement for a doctor?
- **Answer:** No, the system explicitly includes an ethical disclaimer. It is a decision support tool for preliminary triage and fast referral to the right medical specialist.

---

## 5. Emergency Checklist
- [ ] MongoDB is running.
- [ ] `run_project.bat` launched 3 terminal windows cleanly.
- [ ] Browser opened at `http://localhost:5173`.
- [ ] Keep this guide open for quick credential reference during demo!
