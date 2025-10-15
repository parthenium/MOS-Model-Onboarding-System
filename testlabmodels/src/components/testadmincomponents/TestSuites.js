import { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import * as XLSX from "xlsx";
import { testSuitesAPI, devicesAPI } from "../../utils/api";

export default function TestSuite({ currentUser }) {
  const [testsuite, setTestSuite] = useState([]);
  const [devices, setDevices] = useState([]);
  const [deviceType, setDeviceType] = useState("");
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  //loading test suite templates and devices from backend
  useEffect(() => {
    loadTemplates();
    loadDevices();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await testSuitesAPI.getAll();
      console.log('Test suites API response:', data);
      setSavedTemplates(data || []);
    } catch (err) {
      console.error('Error loading templates:', err);
      setError('Failed to load test suite templates');
      setSavedTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const loadDevices = async () => {
    try {
      const data = await devicesAPI.getAll();
      console.log('Devices API response:', data);
      
      if (data && Array.isArray(data)) {
        const deviceTypes = [...new Set(data.map(device => device.device_type || device.deviceType))];
        console.log('Extracted device types:', deviceTypes);
        const filteredTypes = deviceTypes.filter(type => type); // Filter out undefined/null values
        setDevices(filteredTypes.length > 0 ? filteredTypes : ['Generic']);
      } else {
        console.warn('Devices API returned unexpected format:', data);
        setDevices(['Smartphone', 'Tablet', 'Laptop', 'Desktop', 'Generic']);
      }
    } catch (err) {
      console.error('Error loading devices:', err);
      setError('Failed to load device types');
      setDevices(['Smartphone', 'Tablet', 'Laptop', 'Desktop', 'Generic']);
    }
  };

  function handleTestSuiteExcelUpload(e) {
    if (!e.target.files.length) return;
    const reader = new FileReader();
    reader.readAsArrayBuffer(e.target.files[0]);

    reader.onload = (event) => {
      const workbook = XLSX.read(event.target.result, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const parsedData = XLSX.utils.sheet_to_json(sheet);
      setTestSuite(parsedData);
    };
  }

  async function handleSaveTemplate() {
    if (!deviceType) {
      alert("Please select a device type.");
      return;
    }
    if (!testsuite || !testsuite.length) {
      alert("Please upload a test suite before saving.");
      return;
    }

    const existingTemplate = savedTemplates.find(
      template => template.device_type?.toLowerCase() === deviceType.toLowerCase()
    );
    
    if (existingTemplate) {
      alert(`A test suite template already exists for "${deviceType}". Please delete the existing template first or choose a different device type.`);
      return;
    }

    const templateData = {
      name: `${deviceType} Test Suite`,    
      description: `Test suite template for ${deviceType} devices`,
      device_type: deviceType,
      test_cases: testsuite,
      createdBy: currentUser?.id
    };

    try {
      setLoading(true);
      await testSuitesAPI.create(templateData);
      alert(`Template saved for ${deviceType}`);
      
      //reloading templates to get updated list
      await loadTemplates();
      
      setDeviceType("");
      setTestSuite([]);
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteTemplate(templateId, deviceType) {
    if (!window.confirm(`Are you sure you want to delete the template for "${deviceType}"?`)) {
      return;
    }

    try {
      setLoading(true);
      await testSuitesAPI.delete(templateId);
      alert(`Template for ${deviceType} deleted successfully`);
      
      //reloading templates to get updated list
      await loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error';
    
      if (errorMessage.toLowerCase().includes('test run') || 
          errorMessage.toLowerCase().includes('constraint') ||
          errorMessage.toLowerCase().includes('foreign key') ||
          errorMessage.toLowerCase().includes('referenced')) {
        alert(`Cannot delete the "${deviceType}" test suite template because it is currently being used by one or more test runs. Please delete or reassign the associated test runs first.`);
      } else {
        alert(`Failed to delete template: ${errorMessage}`);
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="testsuite-creation">
      {loading && <div>Loading...</div>}
      {error && <div style={{color: 'red'}}>{error}</div>}
      
      <input type="file" accept=".xlsx, .xls" onChange={handleTestSuiteExcelUpload} />

      {testsuite && testsuite.length > 0 && (
        <>
          <div style={{ marginTop: "10px" }}>
            <select
              value={deviceType}
              onChange={(e) => setDeviceType(e.target.value)}
              disabled={loading}
            >
              <option value="">-- Select Device Type --</option>
              {devices && devices.map((dev, idx) => (
              <option key={idx} value={dev}>{dev}</option>
              ))}
            </select>

            <button
              onClick={handleSaveTemplate}
              className="button-primary"
              style={{ marginLeft: "10px" }}
              disabled={loading}
            >
              Save as Template
            </button>
          </div>

          <table className="testsuite-table" style={{ marginTop: "20px" }}>
            <thead>
              <tr>
                {testsuite[0] && Object.keys(testsuite[0]).map((key) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {testsuite.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {Object.values(row).map((value, colIndex) => (
                    <td key={colIndex}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      
      {savedTemplates && savedTemplates.length > 0 && (
        <div style={{ marginTop: "40px" }}>
          <h3>Saved Templates</h3>
          {savedTemplates.map((template) => (
            <div
              key={template.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "6px",
                padding: "10px",
                marginBottom: "20px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ margin: 0 }}>{template.device_type}</h4>
                <button
                  className="button-secondary"
                  onClick={() => handleDeleteTemplate(template.id, template.device_type)}
                  style={{ backgroundColor: "#b52d2d" }}
                  disabled={loading}
                >
                  <FaTrash />
                </button>
              </div>

              {template.test_cases && template.test_cases.length > 0 && (
                <table className="testsuite-table" style={{ marginTop: "10px" }}>
                  <thead>
                    <tr>
                      {template.test_cases[0] && Object.keys(template.test_cases[0]).map((key) => (
                        <th key={key}>{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {template.test_cases.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {Object.values(row).map((value, colIndex) => (
                          <td key={colIndex}>{value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
