// src/pages/ContactsPage.jsx
import React, { useState, useEffect } from "react";
import { apiFetch } from "../api/client";

export default function ContactsPage({ initData }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadBranches();
  }, []);

  async function loadBranches() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/content/branches/");
      setBranches(data);
    } catch (err) {
      console.error("Error loading branches:", err);
      setError("Ошибка загрузки данных");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="text-red-400">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Контакты</h1>
        
        {branches.length > 0 ? (
          <div className="space-y-6">
            {branches.map((branch) => (
              <div key={branch.id} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <h2 className="text-xl font-bold text-red-400 mb-3">{branch.name}</h2>
                <div className="space-y-2 text-gray-300">
                  <p><span className="text-gray-400">Адрес:</span> {branch.address}</p>
                  <p><span className="text-gray-400">Телефон:</span> {branch.phone}</p>
                  <p><span className="text-gray-400">Часы работы:</span> {branch.working_hours}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-12">
            Филиалы не найдены
          </div>
        )}
        
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>+998 55 701-09-09</p>
        </div>
      </div>
    </div>
  );
}