import React, { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', background: '#09090B', color: '#F43F5E', fontFamily: 'monospace', height: '100vh' }}>
          <h2>React App Crashed Sequence:</h2>
          <p>{this.state.error?.toString()}</p>
          <pre>{this.state.errorInfo?.componentStack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const baseRoutes = {
  A: { id: 'A', name: 'Highway Route', icon: '🛣️', baseTime: 20 },
  B: { id: 'B', name: 'City Roads', icon: '🚗', baseTime: 35 },
  C: { id: 'C', name: 'Metro Line', icon: '🚇', baseTime: 45 }
};

const WEATHERS = ["Clear", "Light Rain", "Heavy Rain", "Fog"];
const INCIDENTS = ["Clear", "Minor Traffic", "Road Work", "Severe Accident", "Flooding"];

const initRoutes = () => {
  const routes = {};
  Object.keys(baseRoutes).forEach(k => {
    routes[k] = {
      ...baseRoutes[k],
      congestionLevel: 20,
      incidents: ['Clear'],
      estimatedTime: baseRoutes[k].baseTime,
      safetyScore: 95,
      weatherImpact: 'Clear',
      lastUpdate: Date.now(),
      changed: { congestionLevel: false, incidents: false, estimatedTime: false, safetyScore: false, weatherImpact: false }
    };
  });
  return routes;
};

function App() {
  const [time, setTime] = useState(new Date());
  const [routes, setRoutes] = useState(initRoutes());
  const [selectedRoute, setSelectedRoute] = useState(null);
  
  const [apiKey, setApiKey] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [autoAnalyze, setAutoAnalyze] = useState(false);
  
  // Phase 5 Additions
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const prevAlertStates = useRef({});

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  };

  useEffect(() => {
    const simInterval = setInterval(() => {
      setRoutes(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(routeKey => {
          const route = next[routeKey];
          let newCongestion = route.congestionLevel + (Math.floor(Math.random() * 25) - 12);
          newCongestion = Math.max(5, Math.min(95, newCongestion));
          
          let newIncident = "Clear";
          if (Math.random() > 0.65) {
             const badIncidents = INCIDENTS.filter(i => i !== "Clear");
             newIncident = badIncidents[Math.floor(Math.random() * badIncidents.length)];
          }

          let newWeather = route.weatherImpact;
          if (Math.random() > 0.8) {
             newWeather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
          }
          
          let newEst = Math.round(baseRoutes[routeKey].baseTime * (1 + (newCongestion / 100)));
          if (newIncident === 'Minor Traffic') newEst += 5;
          if (newIncident === 'Road Work') newEst += 10;
          if (['Severe Accident', 'Flooding'].includes(newIncident)) newEst += 20;

          if (['Heavy Rain'].includes(newWeather)) newEst += 8;
          if (newWeather === 'Fog') newEst += 12;
          
          let newSafety = 100 - (newCongestion / 3);
          if (newIncident === 'Minor Traffic') newSafety -= 10;
          if (newIncident === 'Road Work') newSafety -= 25;
          if (['Severe Accident', 'Flooding'].includes(newIncident)) newSafety -= 45;
          if (['Heavy Rain', 'Fog'].includes(newWeather)) newSafety -= 15;
          
          newSafety = Math.max(0, Math.min(100, Math.round(newSafety)));

          next[routeKey] = {
             ...route,
             congestionLevel: newCongestion,
             incidents: [newIncident],
             weatherImpact: newWeather,
             estimatedTime: newEst,
             safetyScore: newSafety,
             lastUpdate: Date.now(),
             changed: {
               congestionLevel: route.congestionLevel !== newCongestion,
               incidents: route.incidents[0] !== newIncident,
               weatherImpact: route.weatherImpact !== newWeather,
               estimatedTime: route.estimatedTime !== newEst,
               safetyScore: route.safetyScore !== newSafety
             }
          };
        });
        return next;
      });

      setTimeout(() => {
        setRoutes(curr => {
          const resetNext = { ...curr };
          Object.keys(resetNext).forEach(k => {
             resetNext[k] = { ...resetNext[k], changed: { congestionLevel: false, incidents: false, weatherImpact: false, estimatedTime: false, safetyScore: false } };
          });
          return resetNext;
        });
      }, 1500);
    }, 8000);
    return () => clearInterval(simInterval);
  }, []);

  const handleAnalyzeRoutes = useCallback(async () => {
    setIsAnalyzing(true);
    setAiResult(null);
    setAiError(null);
    
    // MOCK MODE FALLBACK (If no API Key is provided)
    if (!apiKey) {
        setTimeout(() => {
            const scope = selectedRoute ? selectedRoute : 'A';
            const mockRes = {
                recommendation: baseRoutes[scope].name,
                reason: "[MOCK MODE] Live AI offline. Based on current simulated traffic patterns, this trajectory maintains optimal flow.",
                riskFlags: ["Simulated AI Mode", "Unverified Safety"],
                confidence: Math.floor(Math.random() * 20) + 75, // 75-95
                eta: `${routes[scope].estimatedTime} min`
            };
            
            setAiResult(mockRes);
            setHistory(curr => {
                const newEntry = {
                    time: new Date(),
                    recommendation: mockRes.recommendation,
                    confidence: mockRes.confidence,
                    topRisk: mockRes.riskFlags[0]
                };
                return [newEntry, ...curr].slice(0, 5);
            });
            
            setIsAnalyzing(false);
        }, 2200);
        return;
    }

    const cleanPayload = {};
    const scope = selectedRoute ? [selectedRoute] : Object.keys(routes);
    
    scope.forEach(k => {
        cleanPayload[k] = {
            name: routes[k].name,
            congestion: routes[k].congestionLevel,
            incident: routes[k].incidents[0],
            weather: routes[k].weatherImpact,
            est_time: routes[k].estimatedTime,
            safety: routes[k].safetyScore
        };
    });

    const systemPrompt = `You are ClearPath AI, an urban mobility analyst. Respond ONLY in JSON: { "recommendation": "Route X", "reason": "string (2 sentences)", "riskFlags": ["string"], "confidence": number, "eta": "string" }. Context: Data contains only selected routes if specified.`;
    
    try {
      const res = await fetch('/api/anthropic/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 300,
          system: systemPrompt,
          messages: [{ role: 'user', content: `Current Route Snapshot:\n${JSON.stringify(cleanPayload)}` }]
        })
      });

      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      let rawText = data.content[0].text;
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) rawText = jsonMatch[0];
      
      const parsedRes = JSON.parse(rawText);
      setAiResult(parsedRes);

      // Phase 5: Append to History
      setHistory(curr => {
          const newEntry = {
              time: new Date(),
              recommendation: parsedRes.recommendation,
              confidence: parsedRes.confidence,
              topRisk: parsedRes.riskFlags?.[0] || 'NONE'
          };
          return [newEntry, ...curr].slice(0, 5);
      });

    } catch (err) {
      console.error(err);
      setAiError("SIGNAL LOST — RETRY");
    } finally {
      setIsAnalyzing(false);
    }
  }, [routes, selectedRoute, apiKey]);

  // Phase 4 & 5: Watcher for Auto-Analyze and Smart Alerts
  const prevRoutesRef = useRef(routes);
  useEffect(() => {
     let shouldTriggerAuto = false;

     Object.keys(routes).forEach(routeKey => {
         const curr = routes[routeKey];
         const prev = prevRoutesRef.current[routeKey];
         if (!prev) return;
         
         // 1. SMART ALERT BANNER LOGIC
         const isCritical = curr.congestionLevel > 80 || ["Severe Accident", "Flooding"].includes(curr.incidents[0]);
         const wasCritical = prevAlertStates.current[routeKey] || false;
         
         if (isCritical && !wasCritical) {
             const alertId = Date.now() + routeKey;
             setAlerts(currAlerts => [...currAlerts, {
                 id: alertId,
                 icon: curr.incidents[0] === 'Flooding' ? '🌊' : '⚠',
                 text: `INCIDENT DETECTED ON ROUTE ${routeKey} (${curr.incidents[0].toUpperCase()}) — AI SYSTEM RE-ANALYZING`
             }]);
             setTimeout(() => {
                 setAlerts(currAlerts => currAlerts.filter(a => a.id !== alertId));
             }, 6000);

             // If AI auto is on, encountering a critical alert triggers it organically
             if (autoAnalyze) shouldTriggerAuto = true;
         }
         prevAlertStates.current[routeKey] = isCritical;

         // 2. STANDARD AUTO-ANALYZE LOGIC (large logic swings)
         if (autoAnalyze) {
            const scopeCheck = selectedRoute ? [selectedRoute] : Object.keys(routes);
            if (scopeCheck.includes(routeKey)) {
                if (Math.abs(prev.safetyScore - curr.safetyScore) >= 15 || 
                    Math.abs(prev.congestionLevel - curr.congestionLevel) >= 15) {
                    shouldTriggerAuto = true;
                }
            }
         }
     });

     // If someone forces auto-analyze without key, we will still simulate
     if (shouldTriggerAuto && !isAnalyzing) {
         handleAnalyzeRoutes();
     }

     prevRoutesRef.current = routes;
  }, [routes, autoAnalyze, apiKey, isAnalyzing, selectedRoute, handleAnalyzeRoutes]);


  const getCongestionColor = (level) => {
      if(level < 40) return 'var(--success)';
      if(level <= 70) return 'var(--warning)';
      return 'var(--danger)';
  };

  const getIncidentClass = (inc) => {
      if(inc === 'Clear') return 'incident-clear';
      if(['Minor Traffic', 'Road Work'].includes(inc)) return 'incident-minor';
      return 'incident-major';
  };

  const getSafetyColor = (score) => {
      if(score >= 80) return 'var(--success)';
      if(score >= 50) return 'var(--warning)';
      return 'var(--danger)';
  };

  const renderRouteCard = (routeId) => {
      const route = routes[routeId];
      const isSelected = selectedRoute === routeId;
      
      const cColor = getCongestionColor(route.congestionLevel);
      const sColor = getSafetyColor(route.safetyScore);
      
      return (
         <div 
            className={`advanced-route-card animate-slide-up ${isSelected ? 'selected' : ''}`}
            onClick={() => setSelectedRoute(isSelected ? null : routeId)}
         >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                   <span style={{fontSize: '24px'}}>{route.icon}</span>
                   <div>
                       <h3 className="card-route-name">{route.name}</h3>
                       <div className={`route-time ${route.changed.estimatedTime ? 'flash-update' : ''}`}>ETA: {route.estimatedTime} min</div>
                   </div>
                </div>
                
                {/* CSS Circular Gauge */}
                <div className="gauge-container" title={`Safety Score: ${route.safetyScore}`} style={{
                   background: `conic-gradient(${sColor} ${route.safetyScore}%, rgba(255,255,255,0.1) 0)`
                }}>
                   <div className={`gauge-inner ${route.changed.safetyScore ? 'flash-update' : ''}`}>
                       {route.safetyScore}
                   </div>
                </div>
            </div>

            <div className={`congestion-bar-container ${route.changed.congestionLevel ? 'flash-update' : ''}`}>
                <div className="c-label">Congestion ({route.congestionLevel}%)</div>
                <div className="c-track">
                    <div className="c-fill" style={{ width: `${route.congestionLevel}%`, backgroundColor: cColor }}></div>
                </div>
            </div>

            <div style={{display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap'}}>
                <span className={`incident-badge ${getIncidentClass(route.incidents[0])} ${route.changed.incidents ? 'flash-update' : ''}`}>
                   {route.incidents[0]}
                </span>
                {route.weatherImpact !== 'Clear' && (
                   <span className={`weather-tag ${route.changed.weatherImpact ? 'flash-update' : ''}`}>
                      {route.weatherImpact}
                   </span>
                )}
            </div>
         </div>
      );
  };

  return (
    <div className="app-wrapper">
      <nav className="top-nav animate-slide-down">
        <div className="logo-container">
          <div className="logo-icon"></div>
          <div className="logo">ClearPath</div>
        </div>
        
        <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
            <input 
              type="password" 
              placeholder="Anthropic API Key (sk-ant-...)" 
              className="clean-input api-input"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <button 
              className="clean-input nav-btn" 
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              style={{ background: isHistoryOpen ? 'rgba(139, 92, 246, 0.2)' : '', color: isHistoryOpen ? '#FAFAFA' : 'var(--text-muted)' }}
            >
              🖥️ Logs {history.length > 0 && `(${history.length})`}
            </button>
            <div className="nav-status">
              <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                <div className="live-dot"></div>
                <span>Active</span>
              </div>
              <div style={{fontWeight: '600', fontSize: '15px'}}>{formatTime(time)}</div>
            </div>
        </div>
      </nav>

      {/* Smart Alert Banner Overlay */}
      <div className="alerts-container">
          {alerts.map(alert => (
             <div key={alert.id} className="smart-alert-banner animate-slide-down">
                <span className="alert-icon">{alert.icon}</span>
                <span className="alert-text">{alert.text}</span>
             </div>
          ))}
      </div>

      <main className="map-canvas">
        
        {/* Dynamic Visual SVG Map */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
           <svg width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                   <feGaussianBlur stdDeviation="8" result="blur" />
                   <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Decorative City Grid */}
              <g stroke="rgba(255,255,255,0.03)" strokeWidth="2">
                 <line x1="100" y1="0" x2="100" y2="800" />
                 <line x1="300" y1="0" x2="300" y2="800" />
                 <line x1="500" y1="0" x2="500" y2="800" />
                 <line x1="700" y1="0" x2="700" y2="800" />
                 <line x1="900" y1="0" x2="900" y2="800" />
                 <line x1="1100" y1="0" x2="1100" y2="800" />
                 <line x1="0" y1="150" x2="1200" y2="150" />
                 <line x1="0" y1="350" x2="1200" y2="350" />
                 <line x1="0" y1="550" x2="1200" y2="550" />
                 <line x1="0" y1="750" x2="1200" y2="750" />
              </g>

              {/* ROUTE C: Metro Line (Looping Left Curve) */}
              <path d="M 500 650 Q 400 300 950 200" fill="none" 
                    stroke={getCongestionColor(routes['C'].congestionLevel)} 
                    strokeWidth={selectedRoute === 'C' ? 8 : 4} 
                    strokeDasharray="12,12" 
                    filter={selectedRoute === 'C' ? 'url(#glow)' : ''} 
                    opacity={selectedRoute && selectedRoute !== 'C' ? 0.2 : 0.9} 
                    style={{ transition: 'stroke 0.8s, opacity 0.3s, stroke-width 0.3s' }} />
              
              {/* ROUTE B: City Roads (Jagged) */}
              <path d="M 500 650 L 500 450 L 750 450 L 750 200 L 950 200" fill="none" 
                    stroke={getCongestionColor(routes['B'].congestionLevel)} 
                    strokeWidth={selectedRoute === 'B' ? 8 : 4} 
                    filter={selectedRoute === 'B' ? 'url(#glow)' : ''} 
                    opacity={selectedRoute && selectedRoute !== 'B' ? 0.2 : 1}
                    style={{ transition: 'stroke 0.8s, opacity 0.3s, stroke-width 0.3s' }} />
                    
              {/* ROUTE A: Highway (Sweeping Right Curve) */}
              <path d="M 500 650 Q 900 600 950 200" fill="none" 
                    stroke={getCongestionColor(routes['A'].congestionLevel)} 
                    strokeWidth={selectedRoute === 'A' ? 10 : 5} 
                    filter={selectedRoute === 'A' ? 'url(#glow)' : ''} 
                    opacity={selectedRoute && selectedRoute !== 'A' ? 0.2 : 1}
                    style={{ transition: 'stroke 0.8s, opacity 0.3s, stroke-width 0.3s' }} />

              {/* Start & End Nodes */}
              <circle cx="500" cy="650" r="10" fill="#FAFAFA" />
              <text x="500" y="685" fill="#A1A1AA" fontSize="16" fontFamily="sans-serif" fontWeight="700" textAnchor="middle" letterSpacing="1">START: KORAMANGALA</text>

              <circle cx="950" cy="200" r="14" fill="#8B5CF6" filter="url(#glow)" />
              <text x="950" y="170" fill="#FAFAFA" fontSize="18" fontFamily="sans-serif" fontWeight="800" textAnchor="middle" letterSpacing="1">WHITEFIELD IT PARK</text>
           </svg>
        </div>

        {/* Left Interactive Routes Panel */}
        <div className="floating-drawer animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="drawer-header">
             <input type="text" className="search-input" placeholder="Start" defaultValue="Koramangala" />
             <div className="search-divider"></div>
             <input type="text" className="search-input" placeholder="End" defaultValue="Whitefield" />
          </div>

          <div className="drawer-body">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px 8px 20px'}}>
                  <div className="drawer-section-title" style={{padding: 0}}>Route Data</div>
                  <div className="auto-toggle-container" onClick={() => setAutoAnalyze(!autoAnalyze)}>
                      <span style={{fontSize: '13px', color: 'var(--text-muted)'}}>AI Pilot</span>
                      <div className={`toggle-switch ${autoAnalyze ? 'active' : ''}`}>
                          <div className="toggle-knob"></div>
                      </div>
                      {autoAnalyze && <span className="auto-badge">⚡ AUTO</span>}
                  </div>
              </div>

              {/* Color Code Legend */}
              <div className="legend-container">
                 <div className="legend-item"><div className="legend-dot" style={{background: 'var(--success)'}}></div><span style={{color: 'var(--text-muted)'}}>&lt;40</span></div>
                 <div className="legend-item"><div className="legend-dot" style={{background: 'var(--warning)'}}></div><span style={{color: 'var(--text-muted)'}}>40-70</span></div>
                 <div className="legend-item"><div className="legend-dot" style={{background: 'var(--danger)'}}></div><span style={{color: 'var(--text-muted)'}}>&gt;70</span></div>
              </div>
              
              <div className="compact-list" style={{gap: '12px', padding: '12px 20px'}}>
                  {renderRouteCard('A')}
                  {renderRouteCard('B')}
                  {renderRouteCard('C')}
              </div>
          </div>
          
          <div className="drawer-footer">
              <button 
                  className="btn-apple-primary analyze-action-prominent" 
                  onClick={handleAnalyzeRoutes} 
                  disabled={isAnalyzing || (!selectedRoute && autoAnalyze)}
              >
                  {isAnalyzing ? 'Processing AI...' : selectedRoute ? `Analyze ${baseRoutes[selectedRoute].name}` : 'ANALYZE ROUTES'}
              </button>
          </div>
        </div>

        {/* AI Processing and Result Overlay */}
        {(isAnalyzing || aiResult || aiError) && (
            <div className="floating-ai-widget animate-slide-left">
                 {isAnalyzing && (
                    <div className="processing-state loader-layer">
                       <div className="pulse-core amber-pulse"></div>
                       <div className="typewriter-container">
                          <p className="typewriter">CLAUDE AI: PROCESSING LIVE ...</p>
                       </div>
                    </div>
                 )}

                 {aiError && !isAnalyzing && (
                    <div className="error-state loader-layer">
                       <h2 style={{color: 'var(--danger)', letterSpacing: '2px', fontFamily: 'monospace'}}>SIGNAL LOST</h2>
                       <p style={{color: 'var(--text-main)'}}>{aiError}</p>
                       <button className="btn-apple-primary" onClick={handleAnalyzeRoutes}>REBOOT</button>
                    </div>
                 )}

                 {aiResult && !isAnalyzing && (
                    <div className="result-overlay-card">
                       <button className="close-ai-btn" onClick={() => setAiResult(null)}>×</button>
                       <div className="result-header">
                          <h3 className="result-title">AI Recommendation</h3>
                       </div>
                       
                       <div className="recommendation-badge">
                          {aiResult.recommendation}
                       </div>
                       
                       <div className="eta-display">
                          <div className="eta-label">ESTIMATED ARRIVAL TIME</div>
                          <div className="eta-clock">{aiResult.eta}</div>
                       </div>

                       <div className="confidence-meter-container">
                          <div className="confidence-label">
                             <span>AI CONFIDENCE</span>
                             <span>{aiResult.confidence}%</span>
                          </div>
                          <div className="confidence-track">
                              <div className="confidence-fill" style={{ width: `${aiResult.confidence}%` }}></div>
                          </div>
                       </div>

                       <div className="risk-container">
                          {aiResult.riskFlags?.map((flag, idx) => (
                              <div key={idx} className="risk-chip">⚠ {flag}</div>
                          ))}
                          {(!aiResult.riskFlags || aiResult.riskFlags.length === 0) && <div className="risk-chip success-chip">✓ NO RISKS IDENTIFIED</div>}
                       </div>

                       <div className="reason-text">
                          <strong>Reasoning:</strong> {aiResult.reason}
                       </div>
                    </div>
                 )}
            </div>
        )}

        {/* 2. Route Intel Log (Slide Down Over UI) */}
        {isHistoryOpen && (
            <div className="history-dropdown animate-slide-down">
                <div className="history-header">
                    <span className="history-tab-text">ROUTE INTEL LOG</span>
                    <button className="clear-log-btn" onClick={() => setHistory([])}>CLEAR</button>
                </div>
                
                <div className="history-content">
                    {history.length === 0 ? (
                        <div className="log-empty">No AI analysis data yet.</div>
                    ) : (
                        history.map((log, i) => (
                           <div key={i} className="log-entry">
                              <div className="log-time">[{formatTime(log.time)}]</div>
                              <div className="log-col log-rec">{log.recommendation}</div>
                              <div className="log-col log-conf">{log.confidence}% CONF</div>
                              <div className="log-col log-risk">RISK: {log.topRisk}</div>
                           </div>
                        ))
                    )}
                </div>
            </div>
        )}

      </main>
    </div>
  );
}

export default function AppWrapper() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
