import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { modelsAPI } from "../../utils/api";

export default function ModelManagement() {
  const [models, setModels]= useState([]);
  const [newModelName, setNewModelName]=useState("");
  const [error, setError]=useState("");
  const [loading, setLoading]=useState(true);
  const [adding, setAdding]=useState(false);

  useEffect(() => {
    fetchData();
  }, []);



  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      const modelList=await modelsAPI.getAll();
      setModels(modelList);
    } catch (error) {
      console.error('Error fetching data:',error);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddModel(e) {
    e.preventDefault();
    const trimmedModelName=newModelName.trim();

    if (!trimmedModelName){
      setError("Model name is required.");
      return;
    }

    //checkingwhether model name already exists
    if (models.some(model => model.name.toLowerCase()===trimmedModelName.toLowerCase())){
      setError("This model name already exists.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      const newModel={
        name: trimmedModelName,
        oemId: 4, 
        deviceId: 6, 
        version: "",
        description: ""
      };
      
      const createdModel=await modelsAPI.create(newModel);
      setModels([...models, createdModel]);
      setNewModelName("");
    } catch (error) {
      console.error('Error adding model:', error);
      setError(error.message || "Failed to add model. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveModel(modelId, modelName) {
    if (window.confirm(`Are you sure you want to delete model "${modelName}"?`)) {
      try {
        setError("");
        await modelsAPI.delete(modelId);
        const filteredModels = models.filter((model) => model.id !== modelId);
        setModels(filteredModels);
      } catch (error) {
        console.error('Error removing model:', error);
        setError(error.message || "Failed to remove model. Please try again.");
      }
    }
  }

  if (loading) {
    return <div className="oem-page"><p>Loading models...</p></div>;
  }

  return (
    <div className="oem-page">
      <div className="oem-management">
        <h2>Model Name Management</h2>
        
        {error && <p className="error" style={{color: 'red'}}>{error}</p>}
        
        <form onSubmit={handleAddModel}>
          <input
            type="text"
            placeholder="Enter model name"
            value={newModelName}
            onChange={(e) => setNewModelName(e.target.value)}
            disabled={adding}
            autoFocus
            style={{ width: "300px" }}
          />
          <button type="submit" disabled={adding} style={{ marginLeft: "10px" }}>
            {adding ? "Adding..." : "Add Model"}
          </button>
        </form>

        <h3>Model Names ({models.length})</h3>
        {models.length===0 ? (
          <p>No models added yet.</p>
        ) : (
          <ul>
            {models.map((model) => (
              <li key={model.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <strong>{model.name}</strong>
                </div>
                <button
                  onClick={() => handleRemoveModel(model.id, model.name)}
                  className="remove-btn"
                  aria-label={`Remove model ${model.name}`}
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
