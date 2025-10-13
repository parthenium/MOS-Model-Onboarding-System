import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { oemsAPI } from "../../utils/api";

export default function OEMManagement() {
  const [oems, setOems] = useState([]);
  const [newOEMName, setNewOEMName] = useState("");
  const [newOEMDescription, setNewOEMDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  //fetching all oems on component mount
  useEffect(() => {
    fetchOEMs();
  }, []);

  async function fetchOEMs() {
    try {
      setLoading(true);
      setError("");
      const oemList = await oemsAPI.getAll();
      setOems(oemList);
    } catch (error) {
      console.error('Error fetching OEMs:', error);
      setError("Failed to load OEMs. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddOEM(e) {
    e.preventDefault();
    const trimmedOEMName = newOEMName.trim();

    if (!trimmedOEMName) {
      setError("OEM name cannot be empty.");
      return;
    }
    
    if (oems.find(oem => oem.name.toLowerCase() === trimmedOEMName.toLowerCase())) {
      setError("OEM already exists.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      const newOEM = {
        name: trimmedOEMName,
        description: newOEMDescription.trim() || ""
      };
      
      const createdOEM = await oemsAPI.create(newOEM);
      setOems([...oems, createdOEM]);
      setNewOEMName("");
      setNewOEMDescription("");
    } catch (error) {
      console.error('Error adding OEM:', error);
      setError(error.message || "Failed to add OEM. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveOEM(oemId, oemName) {
    if (window.confirm(`Are you sure you want to delete OEM "${oemName}"?`)) {
      try {
        setError("");
        await oemsAPI.delete(oemId);
        const filteredOEMs = oems.filter((oem) => oem.id !== oemId);
        setOems(filteredOEMs);
      } catch (error) {
        console.error('Error removing OEM:', error);
        setError(error.message || "Failed to remove OEM. Please try again.");
      }
    }
  }

  if (loading) {
    return <div className="oem-page"><p>Loading OEMs...</p></div>;
  }

  return (
    <div className="oem-page">
      <div className="oem-management">
        <h2>OEM Management</h2>
        
        {error && <p className="error" style={{color: 'red'}}>{error}</p>}
        
        <form onSubmit={handleAddOEM}>
          <input
            type="text"
            placeholder="Enter OEM name"
            value={newOEMName}
            onChange={(e) => setNewOEMName(e.target.value)}
            disabled={adding}
            autoFocus
          />
          <input
            type="text"
            placeholder="Enter OEM description (optional)"
            value={newOEMDescription}
            onChange={(e) => setNewOEMDescription(e.target.value)}
            disabled={adding}
            style={{ marginLeft: "10px" }}
          />
          <button type="submit" disabled={adding} style={{ marginLeft: "10px" }}>
            {adding ? "Adding..." : "Add OEM"}
          </button>
        </form>

        <h3>Existing OEMs ({oems.length})</h3>
        {oems.length === 0 ? (
          <p>No OEMs added yet.</p>
        ) : (
          <ul>
            {oems.map((oem) => (
              <li key={oem.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <strong>{oem.name}</strong>
                  {oem.description && <div style={{fontSize: '0.9em', color: '#666'}}>{oem.description}</div>}
                </div>
                <button
                  onClick={() => handleRemoveOEM(oem.id, oem.name)}
                  className="remove-btn"
                  aria-label={`Remove OEM ${oem.name}`}
                >
                  <FaTrash />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
