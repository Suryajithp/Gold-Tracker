"use client";

import React, { useState, useEffect } from 'react';
import { Client, Databases, ID, Query } from 'appwrite';

// --- Appwrite Configuration ---
const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1') // Your API Endpoint
    .setProject('699095920036b7cf2545');              // Your Project ID

const databases = new Databases(client);
const DATABASE_ID = '699095d9001533f74bf7'; 
const COLLECTION_ID = 'purchases';

interface Purchase {
  $id: string; // Appwrite uses $id for the unique document ID
  date: string;
  amount: number;
  price_per_gram: number;
  weight: number;
}

export default function GoldTracker() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    amount: '',
    price_per_gram: ''
  });

  useEffect(() => {
    fetchPurchases();
  }, []);

  async function fetchPurchases() {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_ID,
        [Query.orderDesc('date')] // Sort by date descending
      );
      setPurchases(response.documents as unknown as Purchase[]);
    } catch (error) {
      console.error("Appwrite fetch error:", error);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const amountNum = parseFloat(formData.amount);
    const priceNum = parseFloat(formData.price_per_gram);
    const weightCalc = amountNum / priceNum;

    try {
      await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        {
          date: formData.date,
          amount: amountNum,
          price_per_gram: priceNum,
          weight: weightCalc
        }
      );
      setFormData({ ...formData, amount: '' });
      fetchPurchases();
    } catch (error) {
      alert("Error saving data. Check your Attributes in Appwrite!");
    }
  }

  async function handleDelete(id: string) {
    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
      fetchPurchases();
    } catch (error) {
      console.error("Delete error:", error);
    }
  }

  // Summary Logic
  const totalAmount = purchases.reduce((sum, p) => sum + p.amount, 0);
  const totalWeight = purchases.reduce((sum, p) => sum + p.weight, 0);

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-10 text-slate-900">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-amber-600">Gold Tracker</h1>
          <p className="text-slate-500 mt-2"></p>
        </header>

        {/* Stats Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <span className="text-slate-400 text-sm font-bold uppercase tracking-wider">Total Investment</span>
            <div className="text-3xl font-black text-slate-800 mt-1">₹{totalAmount.toLocaleString()}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <span className="text-slate-400 text-sm font-bold uppercase tracking-wider">Physical Gold</span>
            <div className="text-3xl font-black text-amber-600 mt-1">{totalWeight.toFixed(3)}g</div>
          </div>
        </div>

        {/* Entry Form */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 mb-10">
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Date</label>
              <input type="date" className="w-full p-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Price/1g (₹)</label>
              <input type="number" step="0.01" className="w-full p-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" value={formData.price_per_gram} onChange={e => setFormData({...formData, price_per_gram: e.target.value})} placeholder="72.50" required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Total Spent (₹)</label>
              <input type="number" className="w-full p-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="1000" required />
            </div>
            <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl shadow-md transition-all active:scale-95">Add Entry</button>
          </form>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Price/g</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Purchase Price</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Weight</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((p) => (
                <tr key={p.$id} className="hover:bg-amber-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{new Date(p.date).toLocaleDateString("en-GB")}</td>
                  <td className="px-6 py-4 text-slate-600">₹{p.price_per_gram}</td>
                  <td className="px-6 py-4 text-slate-600">₹{p.amount}</td>
                  <td className="px-6 py-4 font-bold text-amber-700">{p.weight.toFixed(3)}g</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(p.$id)} className="text-rose-400 hover:text-rose-600 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}