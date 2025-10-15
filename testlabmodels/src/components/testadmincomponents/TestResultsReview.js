import React, { useState, useEffect } from "react";
import { testRunsAPI } from "../../utils/api";

export default function TestResultsReview({ currentUser }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [approvedRuns, setApprovedRuns] = useState([]);

  //loading approved test runs from backend on mount
  useEffect(() => {
    loadApprovedRuns();
  }, []);

  const loadApprovedRuns = async () => {
    try {
      setLoading(true);
      setError(null);
      const allRuns = await testRunsAPI.getAll();
      const approvedRuns = allRuns.filter(run => run.status === 'approved');
      console.log('Approved test runs data:', approvedRuns);
      console.log('First run structure:', approvedRuns[0]); // Debug log
      setApprovedRuns(approvedRuns || []);
    } catch (err) {
      console.error('Error loading approved test runs:', err);
      setError(`Failed to load approved test runs: ${err.message || 'Unknown error'}`);
      setApprovedRuns([]);
    } finally {
      setLoading(false);
    }
  };

  //release test run results to OEM
  async function handleReleaseToOEM(runIndex) {
    const testRun = approvedRuns[runIndex];
    console.log('Test run object:', testRun); // Debug log
    
    const oemName = testRun.oemName || testRun.oem || testRun.oemId || 'Unknown OEM';
    const modelName = testRun.modelName || testRun.model || testRun.modelId || 'Unknown Model';
    
    if (window.confirm(`Are you sure you want to release the test results for "${modelName}" to the OEM "${oemName}"?`)) {
      try {
        setLoading(true);
        
        // Update status to released
        await testRunsAPI.update(testRun.id, {
          ...testRun,
          status: 'released'
        });

        alert(`Test results for model "${modelName}" have been released to OEM "${oemName}".`);

        // Remove from local state
        setApprovedRuns(prev => prev.filter((_, idx) => idx !== runIndex));
        
      } catch (error) {
        console.error('Error releasing test run to OEM:', error);
        alert('Failed to release test results to OEM. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  }

  function renderDownloadLinks(testFiles) {
    if (!testFiles || testFiles.length === 0) return "No files uploaded";

    return testFiles.map((file, idx) => {
      if (typeof file === 'string') {
        return (
          <div key={idx}>
            <a href={file} target="_blank" rel="noreferrer">
              File {idx + 1}
            </a>
          </div>
        );
      } else if (file && typeof file === 'object') {
        const fileUrl = file.url || file.driveUrl || file.path;
        const fileName = file.name || file.filename || `File ${idx + 1}`;
        const uploadedBy = file.uploadedBy || 'Unknown';
        
        if (fileUrl) {
          return (
            <div key={idx}>
              <a href={fileUrl} target="_blank" rel="noreferrer">
                {fileName} - {uploadedBy}
              </a>
            </div>
          );
        } else {
          return (
            <div key={idx}>
              <span style={{color: '#666'}}>{fileName} - {uploadedBy} (no link available)</span>
            </div>
          );
        }
      } else {
        return (
          <div key={idx}>
            <span style={{color: '#666'}}>Invalid file data</span>
          </div>
        );
      }
    });
  }

  //determining overall test run status
  function getTestRunStatus(testRun) {
    const testCases = testRun.results || testRun.test_cases || testRun.cases || [];
    if (testCases.length === 0) return "No Test Cases";
    
    const allPassed = testCases.every((testCase) => testCase.verdict === "pass");
    return allPassed ? "PASSED" : "FAILED";
  }

  if (loading && approvedRuns.length === 0) {
    return (
      <div>
        <h1>Test Results Review</h1>
        <div>Loading approved test runs...</div>
      </div>
    );
  }

  return (
    <div>
      <h1>Test Results Review</h1>
      {loading && <div>Processing...</div>}
      {error && <div style={{color: 'red'}}>{error}</div>}
      
      {approvedRuns && approvedRuns.length === 0 && !loading && (
        <div>No approved test runs pending release to OEMs.</div>
      )}

      {approvedRuns && approvedRuns.map((run, runIndex) => {
        const testCases = run.results || run.test_cases || run.cases || [];
        const testStatus = getTestRunStatus(run);
        
        return (
          <div key={runIndex} style={{ border: "1px solid black", marginBottom: 20, padding: 10 }}>
            <h3>
              Device: {run.deviceType || run.device_type} | 
              OEM: {run.oemName || run.oem || (run.oemId ? `ID: ${run.oemId}` : 'Unknown OEM')} | 
              Model: {run.modelName || run.model || (run.modelId ? `ID: ${run.modelId}` : 'Unknown Model')}
            </h3>
            
            
            <div style={{ marginBottom: 10 }}>
              <strong>Submitted on: </strong>
              <span>
                {run.submittedAt 
                  ? new Date(run.submittedAt).toLocaleString('en-IN', { timeZone:'Asia/Kolkata' })
                  : run.updatedAt 
                    ? (() => {
                        const utcTime = run.updatedAt + 'Z'; 
                        return new Date(utcTime).toLocaleString('en-IN', { timeZone:'Asia/Kolkata' });
                      })()
                    : run.createdAt
                      ? (() => {
                          const utcTime=run.createdAt + 'Z';
                          return new Date(utcTime).toLocaleString('en-IN', { timeZone:'Asia/Kolkata' });
                        })()
                      : 'Unknown'
                }
              </span>
            </div>
            
            <div style={{ marginBottom: 10 }}>
              <strong>Overall Status:</strong>
              <span style={{ 
                color: testStatus==="PASSED" ? "green" : "red",
                fontWeight: "bold"
              }}>
                {testStatus}
              </span>
            </div>

            <table className="testsuite-table mt-15">
              <thead>
                <tr>
                  {testCases.length > 0 
                    ? Object.keys(testCases[0])
                        .filter((key) => key !== "files")
                        .map((key) => <th key={key}>{key}</th>)
                    : null}
                  <th>Uploaded Files</th>
                </tr>
              </thead>
              <tbody>
                {testCases.length > 0 ? (
                  testCases.map((testCase, caseIndex)=>(
                    <tr key={caseIndex}>
                      {Object.entries(testCase).map(
                        ([k, v]) => k !== "files" && <td key={k}>{v}</td>
                      )}
                      <td>{renderDownloadLinks(testCase.files)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="100%">No test cases found</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div style={{ marginTop: 15 }}>
              <button 
                onClick={() => handleReleaseToOEM(runIndex)} 
                disabled={loading}
                style={{
                  backgroundColor:'#007bff',
                  color:'white',
                  border:'none',
                  padding:'10px 20px',
                  borderRadius:'5px',
                  cursor:loading ? 'not-allowed' : 'pointer',
                  fontSize:'16px'
                }}
              >
                Release Results to OEM "{run.oemName || run.oem || (run.oemId ? `ID: ${run.oemId}` : 'Unknown OEM')}"
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
