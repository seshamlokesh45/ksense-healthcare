"use client";

import { useEffect, useState } from "react";
import { calculateRisk } from "@/lib/riskScoring";

export default function Home() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch patients and compute risk
  useEffect(() => {
    async function fetchPatients() {
      try {
        const res = await fetch("/api/patients", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch patients");

        const data = await res.json();
        const patientList = data?.data || [];

        // Calculate risk score for each patient
        const scoredPatients = patientList.map((p: any) => ({
          ...p,
          riskScore: calculateRisk(p),
        }));

        setPatients(scoredPatients);
      } catch (err: any) {
        console.error("Error fetching patients:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPatients();
  }, []);

  // Handle assessment submission
  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setSubmitResult(null);

      // Prepare categories
      const highRisk = patients
        .filter((p) => p.riskScore >= 4)
        .map((p) => p.patient_id);

      const fever = patients
        .filter((p) => parseFloat(p.temperature) >= 99.6)
        .map((p) => p.patient_id);

      const dataQualityIssues = patients
        .filter(
          (p) =>
            !p.age ||
            !p.blood_pressure ||
            !p.temperature ||
            p.blood_pressure.includes("INVALID") ||
            p.temperature.includes("TEMP_ERROR")
        )
        .map((p) => p.patient_id);

      const payload = {
        high_risk_patients: highRisk,
        fever_patients: fever,
        data_quality_issues: dataQualityIssues,
      };

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      setSubmitResult(result);
    } catch (error: any) {
      console.error("Submission failed:", error);
      setSubmitResult({ error: "Submission failed. Try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Healthcare Risk Dashboard</h1>

      {loading && <p>Loading patients...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <table className="border-collapse border border-gray-500 w-full text-center mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-500 px-4 py-2">Patient ID</th>
                <th className="border border-gray-500 px-4 py-2">Name</th>
                <th className="border border-gray-500 px-4 py-2">Age</th>
                <th className="border border-gray-500 px-4 py-2">
                  Blood Pressure
                </th>
                <th className="border border-gray-500 px-4 py-2">Temp (°F)</th>
                <th className="border border-gray-500 px-4 py-2">Risk Score</th>
              </tr>
            </thead>
            <tbody>
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4">
                    No patient data available
                  </td>
                </tr>
              ) : (
                patients.map((p, index) => (
                  <tr key={index}>
                    <td className="border border-gray-500 px-4 py-2">
                      {p.patient_id}
                    </td>
                    <td className="border border-gray-500 px-4 py-2">
                      {p.name}
                    </td>
                    <td className="border border-gray-500 px-4 py-2">{p.age}</td>
                    <td className="border border-gray-500 px-4 py-2">
                      {p.blood_pressure}
                    </td>
                    <td className="border border-gray-500 px-4 py-2">
                      {p.temperature}
                    </td>
                    <td className="border border-gray-500 px-4 py-2 font-semibold">
                      {p.riskScore}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {submitting ? "Submitting..." : "Submit Assessment"}
          </button>

          {submitResult && (
            <div className="mt-4 p-4 border rounded bg-gray-50 text-left">
              <pre className="text-sm">
                {JSON.stringify(submitResult, null, 2)}
              </pre>
            </div>
          )}
        </>
      )}
    </main>
  );
}
