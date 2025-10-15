import React, { useState } from 'react';
import '../../App.css'; 

export default function OEMLandingPage({ currentUser }) {
  const [filterModel, setFilterModel] = useState("");

  //mock data based on logged-in oem
  const getMockDataForOEM = (oemId) => {
    const allMockData = {
      "sparsh_oem": {
        name: "Sparsh",
        totalModels: 4,
        releasedResultsCount: 3,
        models: [
          { id:1, name:"Model1" },
          { id:2, name:"Model2" },
          { id:3, name:"Model3" },
          { id:4, name: "Model4" }
        ],
        releasedResults: [
          {
            id: 1,
            name: "CCTV - Sparsh - Model1 Test Run",
            deviceType: "CCTV",
            model: "Model1",
            releasedAt: "2024-10-10T15:30:00Z",
            status: "PASSED",
            results: [
              {
                testCase: "Video Quality Test",
                requirement: "1080p recording",
                verdict: "pass",
                comments: "Clear video quality achieved",
                files: [
                  { name: "video_sample.mp4", url: "#", uploadedBy: "TestLab" },
                  { name: "quality_report.pdf", url: "#", uploadedBy: "TestLab" }
                ]
              },
              {
                testCase: "Night Vision Test",
                requirement: "Low light performance",
                verdict: "pass",
                comments: "Acceptable performance in low light",
                files: [
                  { name: "night_test.mp4", url: "#", uploadedBy: "TestLab" }
                ]
              }
            ]
          },
          {
            id: 2,
            name: "Audio Device - SParsh - Model2 Test Run",
            deviceType: "Audio Device",
            model: "Model2",
            releasedAt: "2024-10-08T10:15:00Z",
            status: "FAILED",
            results: [
              {
                testCase: "Frequency Response Test",
                requirement: "20Hz-20kHz range",
                verdict: "pass",
                comments: "Frequency response within acceptable range",
                files: [
                  { name: "frequency_chart.png", url: "#", uploadedBy: "TestLab" }
                ]
              },
              {
                testCase: "Battery Life Test",
                requirement: "6+ hours playback",
                verdict: "fail",
                comments: "Only achieved 5.2 hours playback",
                files: [
                  { name: "battery_test_log.txt", url: "#", uploadedBy: "TestLab" }
                ]
              }
            ]
          }
        ]
      },
      "chadda_electronix_oem": {
        name: "Chadda Electronics",
        totalModels: 2,
        releasedResultsCount: 1,
        models: [
          { id: 1, name: "Model1" },
          { id: 2, name: "Model2" },
        ],
        releasedResults: [
          {
            id: 1,
            name: "Audio Device - Chadhha Electronics - Model1 Test Run",
            deviceType: "Audio Device",
            model: "Model1",
            releasedAt: "2024-10-11T11:30:00Z",
            status: "PASSED",
            results: [
              {
                testCase: "Noise Cancellation Test",
                requirement: "30db noise reduction",
                verdict: "pass",
                comments: "Achieved 35dB noise reduction",
                files: [
                  { name: "noise_cancellation_report.pdf", url: "#", uploadedBy: "TestLab" }
                ]
              }
            ]
          }
        ]
      }
    };

    return allMockData[oemId] || {
      name: "Unknown OEM",
      totalModels: 0,
      releasedResultsCount: 0,
      models: [],
      releasedResults: []
    };
  };

  const oemData = getMockDataForOEM(currentUser.id);

  
  function renderDownloadLinks(testFiles) {
    if (!testFiles || testFiles.length === 0) return "No files available";

    return testFiles.map((file, idx) => (
      <div key={idx}>
        <a 
          href={file.url} 
          target="_blank" 
          rel="noreferrer"
          className="oem-file-link"
        >
          📄 {file.name}
        </a>
        <span className="oem-file-uploader">
          - {file.uploadedBy}
        </span>
      </div>
    ));
  }

  
  const filteredResults = oemData.releasedResults.filter(run => {
    if (!filterModel) return true;
    return run.model === filterModel;
  });

  return (
    <div className="oem-portal-container">
      <h1 className="oem-portal-title">
        Test Results Portal - {oemData.name}
      </h1>
      
      
      <div className="oem-welcome-section">
        <h3 className="oem-welcome-title">
          Welcome, {oemData.name}! 
        </h3>
        <p className="oem-welcome-text">
          Here are the test results that have been released for your models.
        </p>
        <div className="oem-stats-container">
          <div className="oem-stat-card">
            <div className="oem-stat-number">
              {oemData.totalModels}
            </div>
            <div className="oem-stat-label">Total Models</div>
          </div>
          <div className="oem-stat-card released">
            <div className="oem-stat-number">
              {oemData.releasedResults.length}
            </div>
            <div className="oem-stat-label">Released Results</div>
          </div>
        </div>
      </div>

      {/*model filter */}
      {oemData.models.length > 0 && (
        <div className="oem-filter-section">
          <label className="oem-filter-label">
            Filter by Model:
          </label>
          <select 
            value={filterModel} 
            onChange={(e) => setFilterModel(e.target.value)}
            className="oem-filter-select"
          >
            <option value="">All Models ({oemData.models.length})</option>
            {oemData.models.map(model => (
              <option key={model.id} value={model.name}>
                {model.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/*logout button */}
      <div className="oem-logout-section">
        <button
          onClick={() => window.location.reload()}
          className="oem-logout-btn"
        >
          Logout
        </button>
      </div>

      {/*no results message */}
      {filteredResults.length === 0 && (
        <div className="oem-no-results">
          <h3>No Test Results Available</h3>
          <p>No test results match the selected filter.</p>
          <p>Released results will appear here once the Test Administrator approves and releases them.</p>
        </div>
      )}

      {/*test results */}
      {filteredResults.map((run, runIndex) => (
        <div key={runIndex} className="oem-test-result-card">
          <div className="oem-result-header">
            <h3 className="oem-result-title">
              📱 {run.deviceType} - {run.model}
            </h3>
            
            <div className="oem-result-details">
              <div>
                <span className="oem-result-detail-label">Test Run: </span>
                <span className="oem-result-detail-value">{run.name}</span>
              </div>
              
              <div>
                <span className="oem-result-detail-label">Released: </span>
                <span className="oem-result-detail-value">
                  {new Date(run.releasedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              
              <div>
                <span className="oem-result-detail-label">Overall Status: </span>
                <span className={`oem-status-badge ${run.status === "PASSED" ? "passed" : "failed"}`}>
                  {run.status === "PASSED" ? "✅ PASSED" : "❌ FAILED"}
                </span>
              </div>
            </div>
          </div>

          {/*test results table*/}
          <div className="oem-table-container">
            <table className="oem-results-table">
              <thead className="oem-table-header">
                <tr>
                  <th className="oem-table-th">Test Case</th>
                  <th className="oem-table-th">Requirement</th>
                  <th className="oem-table-th">Verdict</th>
                  <th className="oem-table-th">Comments</th>
                  <th className="oem-table-th">Test Files</th>
                </tr>
              </thead>
              <tbody>
                {run.results.map((testCase, caseIndex) => (
                  <tr key={caseIndex} className={`oem-table-row ${testCase.verdict}`}>
                    <td className="oem-table-td test-case">
                      {testCase.testCase}
                    </td>
                    <td className="oem-table-td requirement">
                      {testCase.requirement}
                    </td>
                    <td className="oem-table-td verdict">
                      <span className={`oem-verdict-badge ${testCase.verdict}`}>
                        {testCase.verdict === 'pass' ? '✅ PASS' : '❌ FAIL'}
                      </span>
                    </td>
                    <td className="oem-table-td comments">
                      {testCase.comments}
                    </td>
                    <td className="oem-table-td">
                      {renderDownloadLinks(testCase.files)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
