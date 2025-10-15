import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { devicesAPI } from "../../utils/api";

export default function DeviceManagement() {
  const [devices, setDevices]=useState([]);
  const [newDeviceType, setNewDeviceType]=useState("");
  const [newDeviceDescription, setNewDeviceDescription]=useState("");
  const [error, setError]=useState("");
  const [loading, setLoading]=useState(true);
  const [adding, setAdding]=useState(false);

  useEffect(()=>{
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      const deviceList = await devicesAPI.getAll();
      setDevices(deviceList);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddDevice(e) {
    e.preventDefault();
    const trimmedDeviceType=newDeviceType.trim();

    if (!trimmedDeviceType) {
      setError("Device type is required.");
      return;
    }

    //checking if device type already exists
    if (devices.some(device => device.deviceType.toLowerCase()===trimmedDeviceType.toLowerCase())) {
      setError("This device type already exists.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      const newDevice = {
        name: trimmedDeviceType,        // Use device type for name
        deviceType: trimmedDeviceType,  // Use device type for deviceType
        description: newDeviceDescription.trim() || ""
      };
      
      const createdDevice = await devicesAPI.create(newDevice);
      setDevices([...devices, createdDevice]);
      setNewDeviceType("");
      setNewDeviceDescription("");
    } catch (error) {
      console.error('Error adding device:', error);
      setError(error.message || "Failed to add device. Please try again.");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveDevice(deviceId, deviceType) {
    if (window.confirm(`Are you sure you want to delete device type "${deviceType}"?`)) {
      try {
        setError("");
        await devicesAPI.delete(deviceId);
        const filteredDevices = devices.filter((device) => device.id !==deviceId);
        setDevices(filteredDevices);
      } catch (error) {
        console.error('Error removing device type:', error);
        setError(error.message || "Failed to remove device type. Please try again.");
      }
    }
  }

  if (loading) {
    return <div className="oem-page"><p>Loading devices...</p></div>;
  }

  return (
    <div className="oem-page">
      <div className="oem-management">
        <h2>Device Type Management</h2>
        
        {error && <p className="error" style={{color: 'red'}}>{error}</p>}
        
        <form onSubmit={handleAddDevice}>
          <input
            type="text"
            placeholder="Enter device type (e.g., CCTV, Fire Alarm)"
            value={newDeviceType}
            onChange={(e) => setNewDeviceType(e.target.value)}
            disabled={adding}
            autoFocus
            style={{ width: "300px" }}
          />
          <input
            type="text"
            placeholder="Enter description (optional)"
            value={newDeviceDescription}
            onChange={(e) => setNewDeviceDescription(e.target.value)}
            disabled={adding}
            style={{ width: "300px", marginLeft: "10px" }}
          />
          <button type="submit" disabled={adding} style={{ marginLeft: "10px" }}>
            {adding ? "Adding..." : "Add Device Type"}
          </button>
        </form>

        <h3>Device Types ({devices.length})</h3>
        {devices.length===0 ? (
          <p>No device types added yet.</p>
        ) : (
          <ul>
            {devices.map((device) => (
              <li key={device.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div>
                  <strong>{device.deviceType}</strong>
                  {device.description && <span style={{ color: '#666', marginLeft: '10px' }}>- {device.description}</span>}
                </div>
                <button
                  onClick={() => handleRemoveDevice(device.id, device.deviceType)}
                  className="remove-btn"
                  aria-label={`Remove device type ${device.deviceType}`}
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