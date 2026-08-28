/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SimulationProvider } from './context/SimulationContext';
import { Header } from './components/common/Header';
import { Sidebar, ViewType } from './components/common/Sidebar';
import { DemoScenarioBar } from './components/common/DemoScenarioBar';
import { DashboardView } from './components/views/DashboardView';
import { LiveMonitorView } from './components/views/LiveMonitorView';
import { ServerChipFleetView } from './components/views/ServerChipFleetView';
import { ThermalMarginView } from './components/views/ThermalMarginView';
import { PredictionView } from './components/views/PredictionView';
import { RootCauseView } from './components/views/RootCauseView';
import { RecommendationsView } from './components/views/RecommendationsView';
import { SafetyLayerView } from './components/views/SafetyLayerView';
import { WhatIfView } from './components/views/WhatIfView';
import { EnergyOptimizationView } from './components/views/EnergyOptimizationView';
import { MaintenanceView } from './components/views/MaintenanceView';
import { AlertsView } from './components/views/AlertsView';
import { ReportsView } from './components/views/ReportsView';
import { ArchitectureView } from './components/views/ArchitectureView';
import { SettingsView } from './components/views/SettingsView';
import { AboutView } from './components/views/AboutView';

const MainLayout: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView onNavigate={(view) => setActiveView(view)} />;
      case 'live-monitor':
        return <LiveMonitorView />;
      case 'servers-fleet':
        return <ServerChipFleetView />;
      case 'thermal-margin':
        return <ThermalMarginView />;
      case 'prediction':
        return <PredictionView />;
      case 'root-cause':
        return <RootCauseView />;
      case 'recommendations':
        return <RecommendationsView />;
      case 'safety-layer':
        return <SafetyLayerView />;
      case 'what-if':
        return <WhatIfView />;
      case 'energy-optimization':
        return <EnergyOptimizationView />;
      case 'maintenance':
        return <MaintenanceView />;
      case 'alerts':
        return <AlertsView />;
      case 'reports':
        return <ReportsView />;
      case 'architecture':
        return <ArchitectureView />;
      case 'settings':
        return <SettingsView />;
      case 'about':
        return <AboutView />;
      default:
        return <DashboardView onNavigate={(view) => setActiveView(view)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Header with simulated disclaimer banner */}
      <Header />

      {/* Main Workspace with Fixed Left Sidebar & Scrollable Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeView={activeView} onViewChange={setActiveView} />

        <main className="flex-1 overflow-y-auto bg-slate-50/60 flex flex-col justify-between">
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Demo Scenario Simulation Bar at the bottom */}
          <div className="p-6 pt-0 max-w-[1600px] w-full mx-auto">
            <DemoScenarioBar />
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <SimulationProvider>
      <MainLayout />
    </SimulationProvider>
  );
}
