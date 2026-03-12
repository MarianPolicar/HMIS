import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CheckCircle2, XCircle, Loader2, Database, AlertCircle } from 'lucide-react';
import { supabase, testConnection } from '../utils/supabase/client';

export function ConnectionTest() {
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [details, setDetails] = useState<any>(null);

  const runTest = async () => {
    setStatus('testing');
    setMessage('Testing connection...');
    
    // Test 1: Basic connection
    const result = await testConnection();
    
    if (!result.success) {
      setStatus('error');
      setMessage(result.error || 'Connection failed');
      return;
    }
    
    // Test 2: Check if we can query the database
    try {
      const { data: tables, error } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public')
        .limit(5);
      
      if (error) {
        setStatus('error');
        setMessage(`Database query failed: ${error.message}`);
        setDetails({ 
          hint: 'You may need to run the database migrations first. Go to the "Database" tab and run the SQL scripts in your Supabase SQL Editor.',
          error: error
        });
        return;
      }
      
      setStatus('success');
      setMessage('Successfully connected to Supabase!');
      setDetails({
        url: 'https://albonqriyyudfpaadget.supabase.co',
        project: 'albonqriyyudfpaadget',
        tablesFound: tables?.length || 0,
        tables: tables?.map(t => t.table_name).slice(0, 5) || []
      });
    } catch (err) {
      setStatus('error');
      setMessage('Error during connection test');
      setDetails({ error: String(err) });
    }
  };

  // Auto-test on mount
  useEffect(() => {
    runTest();
  }, []);

  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="size-6 text-blue-500" />
          Supabase Connection Test
        </CardTitle>
        <CardDescription>
          Verify your connection to Supabase database
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Display */}
        <div className="flex items-center gap-3">
          {status === 'testing' && (
            <>
              <Loader2 className="size-6 text-blue-500 animate-spin" />
              <div>
                <div className="font-medium">Testing connection...</div>
                <div className="text-sm text-muted-foreground">Please wait</div>
              </div>
            </>
          )}
          
          {status === 'success' && (
            <>
              <CheckCircle2 className="size-6 text-green-500" />
              <div>
                <div className="font-medium text-green-700">Connection Successful!</div>
                <div className="text-sm text-muted-foreground">{message}</div>
              </div>
            </>
          )}
          
          {status === 'error' && (
            <>
              <XCircle className="size-6 text-red-500" />
              <div>
                <div className="font-medium text-red-700">Connection Failed</div>
                <div className="text-sm text-muted-foreground">{message}</div>
              </div>
            </>
          )}
          
          {status === 'idle' && (
            <>
              <Database className="size-6 text-gray-400" />
              <div>
                <div className="font-medium">Ready to test</div>
                <div className="text-sm text-muted-foreground">Click the button to test connection</div>
              </div>
            </>
          )}
        </div>

        {/* Details */}
        {details && (
          <div className="space-y-3">
            {status === 'success' && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="text-sm mb-2">Connection Details:</h4>
                <div className="space-y-1 text-xs font-mono">
                  <div><span className="text-muted-foreground">Project:</span> {details.project}</div>
                  <div><span className="text-muted-foreground">URL:</span> {details.url}</div>
                  <div><span className="text-muted-foreground">Tables Found:</span> {details.tablesFound}</div>
                  {details.tables && details.tables.length > 0 && (
                    <div className="mt-2">
                      <div className="text-muted-foreground mb-1">Sample Tables:</div>
                      {details.tables.map((table: string, idx: number) => (
                        <div key={idx} className="pl-2">• {table}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {status === 'error' && details.hint && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="size-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm mb-1">Next Steps:</h4>
                    <p className="text-xs text-yellow-700">{details.hint}</p>
                  </div>
                </div>
              </div>
            )}
            
            {status === 'error' && details.error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="text-xs font-mono text-red-700">
                  {details.error.message || String(details.error)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button onClick={runTest} disabled={status === 'testing'} size="sm">
            {status === 'testing' ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <Database className="size-4 mr-2" />
                Test Connection
              </>
            )}
          </Button>
          
          {status === 'error' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.open('https://supabase.com/dashboard/project/albonqriyyudfpaadget/editor', '_blank')}
            >
              Open Supabase Dashboard
            </Button>
          )}
          
          {status === 'success' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.open('https://supabase.com/dashboard/project/albonqriyyudfpaadget/editor', '_blank')}
            >
              Go to SQL Editor
            </Button>
          )}
        </div>

        {/* Migration Reminder */}
        {(status === 'idle' || status === 'error') && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-sm mb-2">📋 Haven't run migrations yet?</h4>
            <ol className="list-decimal list-inside text-xs text-muted-foreground space-y-1">
              <li>Go to the <strong>"Database"</strong> tab in this app</li>
              <li>Copy the SQL code for each module</li>
              <li>Open <a href="https://supabase.com/dashboard/project/albonqriyyudfpaadget/editor" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Supabase SQL Editor</a></li>
              <li>Paste and run the SQL to create tables</li>
              <li>Run the RLS policies from the <strong>"RLS"</strong> tab</li>
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
