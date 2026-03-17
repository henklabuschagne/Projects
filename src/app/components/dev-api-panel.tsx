import { useState } from "react";
import { Settings, RotateCcw, Zap, Database, X } from "lucide-react";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Badge } from "./ui/badge";
import { apiConfig } from "../lib/api";
import { toast } from "sonner";

export function DevApiPanel() {
  const [open, setOpen] = useState(false);
  const [latency, setLatency] = useState(apiConfig.simulateLatency);
  const [minMs, setMinMs] = useState(apiConfig.minLatency);
  const [maxMs, setMaxMs] = useState(apiConfig.maxLatency);
  const [errorRate, setErrorRate] = useState(apiConfig.errorRate);

  const handleToggleLatency = (checked: boolean) => {
    setLatency(checked);
    apiConfig.simulateLatency = checked;
  };

  const handleMinMs = (values: number[]) => {
    const v = values[0];
    setMinMs(v);
    apiConfig.minLatency = v;
  };

  const handleMaxMs = (values: number[]) => {
    const v = values[0];
    setMaxMs(v);
    apiConfig.maxLatency = v;
  };

  const handleErrorRate = (values: number[]) => {
    const v = values[0];
    setErrorRate(v);
    apiConfig.errorRate = v;
  };

  const handleReset = () => {
    // Clear all localStorage and reload
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("workplatform_")) {
        localStorage.removeItem(key);
      }
    });
    toast.success("Data reset to defaults. Reloading...");
    setTimeout(() => window.location.reload(), 500);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 p-3 bg-brand-main text-white rounded-full shadow-lg hover:bg-brand-main-light transition-colors cursor-pointer"
        title="Dev API Panel"
      >
        <Settings className="w-5 h-5" />
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed bottom-16 right-4 z-50 w-80 bg-card border border-border rounded-xl shadow-xl">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-brand-primary" />
              <span className="text-sm font-medium">Dev API Panel</span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-5">
            {/* API Simulation */}
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                API Simulation
              </p>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm">Simulate Latency</p>
                  <p className="text-xs text-muted-foreground">Add delay to API calls</p>
                </div>
                <Switch checked={latency} onCheckedChange={handleToggleLatency} />
              </div>

              {latency && (
                <div className="mt-3 space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Min Latency</Label>
                      <Badge variant="secondary" className="text-[10px]">{minMs}ms</Badge>
                    </div>
                    <Slider
                      value={[minMs]}
                      onValueChange={handleMinMs}
                      min={0}
                      max={2000}
                      step={50}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Max Latency</Label>
                      <Badge variant="secondary" className="text-[10px]">{maxMs}ms</Badge>
                    </div>
                    <Slider
                      value={[maxMs]}
                      onValueChange={handleMaxMs}
                      min={0}
                      max={2000}
                      step={50}
                    />
                  </div>
                </div>
              )}

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Error Rate</Label>
                  <Badge
                    variant="secondary"
                    className={`text-[10px] ${errorRate > 0 ? "bg-brand-error-light text-brand-error" : ""}`}
                  >
                    {Math.round(errorRate * 100)}%
                  </Badge>
                </div>
                <Slider
                  value={[errorRate]}
                  onValueChange={handleErrorRate}
                  min={0}
                  max={1}
                  step={0.05}
                />
              </div>
            </div>

            {/* Data Persistence */}
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                Data Persistence
              </p>

              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg mb-3">
                <Database className="w-5 h-5 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Storage</p>
                  <p className="text-sm font-medium">localStorage</p>
                </div>
                <Badge
                  variant="outline"
                  className="text-brand-success border-brand-success-mid bg-brand-success-light text-[10px]"
                >
                  Active
                </Badge>
              </div>

              <Button
                variant="outline"
                className="w-full text-brand-error border-brand-error/30 hover:bg-brand-error-light hover:text-brand-error"
                onClick={handleReset}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset All Data to Defaults
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
