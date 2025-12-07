import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

export const GlobalSettings: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card title="Automation Schedule">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-slate-700">Run Frequency</label>
              <p className="text-xs text-slate-500">How often the tool checks for price drops.</p>
            </div>
            <select className="block w-48 rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border">
              <option>Every 6 Hours</option>
              <option>Every 12 Hours</option>
              <option selected>Daily (24 Hours)</option>
              <option>Weekly</option>
            </select>
          </div>
          
          <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-slate-700">Specific Run Time</label>
              <p className="text-xs text-slate-500">Preferred execution time (local time).</p>
            </div>
            <input type="time" defaultValue="18:00" className="block w-48 rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border" />
          </div>
        </div>
      </Card>

      <Card title="Yahoo API Credentials">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Application ID</label>
            <input type="password" value="************************" readOnly className="mt-1 block w-full rounded-md border-slate-300 bg-slate-50 shadow-sm sm:text-sm p-2 border" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Secret Key</label>
            <input type="password" value="************************" readOnly className="mt-1 block w-full rounded-md border-slate-300 bg-slate-50 shadow-sm sm:text-sm p-2 border" />
          </div>
          <div className="flex justify-end">
            <Button variant="secondary" size="sm">Update Credentials</Button>
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="secondary">Reset Defaults</Button>
        <Button>Save Settings</Button>
      </div>
    </div>
  );
};
