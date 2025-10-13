import React, { useState, useEffect } from "react";
import { testRunsAPI, oemsAPI, modelsAPI } from "../utils/api";

export default function TestManager({ currentUser }) {
  const [loading, setLoading]=useState(false);
  const [error, setError]=useState(null);
  const [submittedRuns, setSubmittedRuns]=useState([]);

  //loadibg submitted test runs from backend on mount
  useEffect(()=>{
    loadSubmittedRuns();
  }, []);

  const loadSubmittedRuns=async () => {
    try {
      setLoading(true);
      setError(null);

      const [allRuns, oemsData, modelsData]=await Promise.all([
        testRunsAPI.getAll(),
        oemsAPI.getAll(),
        modelsAPI.getAll()
      ]);
      
      const submittedRuns=allRuns.filter(run => 
        run.status==='submitted' && run.status !=='archived'
      );
      
      
      const resolvedRuns = submittedRuns.map(run => ({
        ...run,
        oemName: oemsData.find(oem => oem.id===run.oemId)?.name || 'Unknown OEM',
        modelName: modelsData.find(model => model.id===run.modelId)?.name || 'Unknown Model'
      }));
      
      console.log('Submitted test runs data:',resolvedRuns);
      setSubmittedRuns(resolvedRuns || []);
    } catch (err) {
      console.error('Error loading submitted test runs:', err);
      setError(`Failed to load submitted test runs: ${err.message || 'Unknown error'}`);
      setSubmittedRuns([]);
    } finally {
      setLoading(false);
    }
  };
  
  //handler for Test Manager changing verdict for a test case
  async function handleVerdictChange(runIndex, caseIndex, newVerdict) {
    const run=submittedRuns[runIndex];
    const testCases= run.results || run.test_cases || run.cases || [];
    const updatedTestCases=[...testCases];
    updatedTestCases[caseIndex].verdict = newVerdict;

    try {
      await testRunsAPI.update(run.id, {
        ...run,
        results: updatedTestCases
      });

      setSubmittedRuns((prev) => {
        const copy = [...prev];
        const currentResults=copy[runIndex].results || copy[runIndex].test_cases || copy[runIndex].cases || [];
        const updatedResults=[...currentResults];
        updatedResults[caseIndex].verdict = newVerdict;
        copy[runIndex].results = updatedResults;
        // Also update legacy fields for compatibility
        if (copy[runIndex].test_cases) copy[runIndex].test_cases = updatedResults;
        if (copy[runIndex].cases) copy[runIndex].cases = updatedResults;
        return copy;
      });
    } catch (error) {
      console.error('Error updating test verdict:', error);
      alert('Failed to update verdict. Please try again.');
    }
  }

  //determine if entire test run is passed (all test cases verdict === 'pass')
  function isTestRunPassed(testRun) {
    const testCases=testRun.results || testRun.test_cases || testRun.cases || [];
    return testCases.length > 0 && testCases.every((testCase) => testCase.verdict==="pass");
  }

  async function handleSendToTestAdmin(runIndex) {
    const testRun = submittedRuns[runIndex];
    
    try {
      setLoading(true);
      //uUpdating status to approved (sent to Test Admin)
      await testRunsAPI.update(testRun.id, {
        ...testRun,
        status: 'approved'
      });

      alert(`Test run for model "${testRun.modelName}" sent to Test Admin.`);


      setSubmittedRuns(prev => prev.filter((_, idx) => idx !== runIndex));
      
    } catch (error) {
      console.error('Error sending test run to Test Admin:', error);
      alert('Failed to send test run to Test Admin. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  //archive test run functionality (soft delete)
  async function handleDeleteTestRun(runIndex) {
    const testRun=submittedRuns[runIndex];
    
    if (window.confirm(`Are you sure you want to archive the test run for model "${testRun.modelName}"? This will remove it from both Test Manager and Tester views, but preserve the data for audit purposes.`)) {
      try {
        setLoading(true);
        //soft deleteing and markingg as archived instead of deleting
        await testRunsAPI.update(testRun.id, {
          status: 'archived',
          archivedAt: new Date().toISOString()
        });
        
        
        setSubmittedRuns(prev => prev.filter((_, idx) => idx !== runIndex));
        alert(`Test run for model "${testRun.modelName}" archived successfully. It has been removed from both Test Manager and Tester views.`);
        
      } catch (error) {
        console.error('Error archiving test run:', error);
        alert('Failed to archive test run. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  }

  
  function renderDownloadLinks(testFiles) {
    if (!testFiles || testFiles.length === 0) return "No files uploaded";

    return testFiles.map((file, idx) => {
      
      if (typeof file==='string') {
        
        return (
          <div key={idx}>
            <a href={file} target="_blank" rel="noreferrer">
              File {idx + 1}
            </a>
          </div>
        );
      } else if (file && typeof file === 'object') {
        //if file is an object with URL and name
        const fileUrl=file.url || file.driveUrl || file.path;
        const fileName=file.name || file.filename || `File ${idx + 1}`;
        const uploadedBy=file.uploadedBy || 'Unknown';
        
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

  if (!submittedRuns || submittedRuns.length === 0) {
    return (
      <div>
        {loading && <div>Loading test runs...</div>}
        {error && <div style={{color: 'red'}}>{error}</div>}
        {!loading && !error && <div>No test runs available for review.</div>}
      </div>
    );
  }

  return (
    <div>
      <h1>Test Manager Review</h1>
      {loading && <div>Loading...</div>}
      {error && <div style={{color: 'red'}}>{error}</div>}

      {submittedRuns && submittedRuns.length=== 0 && !loading && (
        <div>No submitted test runs found.</div>
      )}

      {submittedRuns && submittedRuns.map((run, runIndex) => {
        const testCases = run.results || [];
        return (
          <div key={runIndex} style={{ border: "1px solid black", marginBottom: 20, padding: 10 }}>
            <h3>
              Device: {run.deviceType} | OEM: {run.oemName} | Model: {run.modelName}
            </h3>
            
            <div style={{ marginBottom: 10 }}>
              <strong>Submitted on: </strong>
              <span>
                {run.submittedAt 
                  ? new Date(run.submittedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
                  : run.updatedAt 
                    ? (() => {
                        
                        const utcTime = run.updatedAt + 'Z'; // 
                        return new Date(utcTime).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
                      })()
                    : 'Unknown'
                }
              </span>
            </div>
            
            <table className="testsuite-table mt-15">
              <thead>
                <tr>
                  {testCases.length > 0 
                    ? Object.keys(testCases[0])
                        .filter((key) => key !== "files" && key !== "verdict")
                        .map((key) => <th key={key}>{key}</th>)
                    : null}
                  <th>Uploaded Files</th>
                  <th>Tester Verdict</th>
                  <th>Manager Verdict</th>
                </tr>
              </thead>
              <tbody>
                {testCases.length > 0 ? (
                  testCases.map((testCase, caseIndex) => (
                    <tr key={caseIndex}>
                      {Object.entries(testCase).map(
                        ([k, v]) => k !== "files" && k !== "verdict" && (
                          <td key={k}>
                            {typeof v === 'object' && v !== null 
                              ? JSON.stringify(v) 
                              : String(v || '')
                            }
                          </td>
                        )
                      )}
                      <td>{renderDownloadLinks(testCase.files)}</td>
                      <td>{testCase.verdict || 'Not set'}</td>
                      <td>
                        <select
                          value={testCase.managerVerdict || testCase.verdict || ""}
                          onChange={(e) => handleVerdictChange(runIndex, caseIndex, e.target.value)}
                        >
                          <option value="">-- select verdict --</option>
                          <option value="pass">Pass</option>
                          <option value="fail">Fail</option>
                          <option value="inconclusive">Inconclusive</option>
                          <option value="error">Error</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="100%">No test cases found</td>
                  </tr>
                )}
              </tbody>
            </table>

            <p>
              Final Test Run Status: <strong>{isTestRunPassed(run) ? "Pass" : "Failed"}</strong>
            </p>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button 
                onClick={() => handleSendToTestAdmin(runIndex)} 
                disabled={loading}
                style={{ 
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                Send to Test Admin
              </button>
              
              <button 
                onClick={() => handleDeleteTestRun(runIndex)} 
                disabled={loading}
                style={{ 
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                Archive Test Run
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
                 
