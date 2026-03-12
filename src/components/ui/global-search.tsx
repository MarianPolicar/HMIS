import { useState, useEffect, useRef } from 'react';
import { Input } from './input';
import { Search, X, User, Calendar, FileText, Pill, TestTube, DollarSign, Users, Clock } from 'lucide-react';
import { Button } from './button';
import { Card } from './card';
import { Badge } from './badge';
import { formatPeso } from '../../utils/currency';
import { apiClient } from '../../utils/api/client';

interface SearchResult {
  id: string;
  type: 'patient' | 'appointment' | 'doctor' | 'nurse' | 'pharmacy' | 'lab' | 'billing' | 'emr';
  title: string;
  subtitle: string;
  metadata?: string;
  icon: any;
}

interface GlobalSearchProps {
  onResultClick?: (result: SearchResult) => void;
  placeholder?: string;
  role: string;
}

export function GlobalSearch({ onResultClick, placeholder, role }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    setLoading(true);
    setIsOpen(true);
    const searchResults: SearchResult[] = [];

    try {
      const lowerQuery = searchQuery.toLowerCase();

      // Search Patients (all roles can search patients)
      if (role === 'admin' || role === 'doctor' || role === 'nurse' || role === 'staff') {
        try {
          const patients = await apiClient.patients.getAll();
          const matchedPatients = patients.filter((p: any) =>
            p.full_name?.toLowerCase().includes(lowerQuery) ||
            p.email?.toLowerCase().includes(lowerQuery) ||
            p.phone?.includes(searchQuery) ||
            p.medical_record_number?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedPatients.map((p: any) => ({
            id: p.id,
            type: 'patient' as const,
            title: p.full_name || 'Unknown Patient',
            subtitle: `MRN: ${p.medical_record_number || 'N/A'}`,
            metadata: p.email || p.phone,
            icon: User,
          })));
        } catch (error) {
          console.error('Error searching patients:', error);
        }
      }

      // Search Appointments
      if (role === 'admin' || role === 'doctor' || role === 'nurse' || role === 'staff' || role === 'patient') {
        try {
          const appointments = await apiClient.appointments.getAll();
          const matchedAppointments = appointments.filter((a: any) =>
            a.patient_name?.toLowerCase().includes(lowerQuery) ||
            a.doctor_name?.toLowerCase().includes(lowerQuery) ||
            a.type?.toLowerCase().includes(lowerQuery) ||
            a.status?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedAppointments.map((a: any) => ({
            id: a.id,
            type: 'appointment' as const,
            title: `${a.patient_name} - ${a.type}`,
            subtitle: `Dr. ${a.doctor_name}`,
            metadata: new Date(a.appointment_date).toLocaleDateString(),
            icon: Calendar,
          })));
        } catch (error) {
          console.error('Error searching appointments:', error);
        }
      }

      // Search Doctors
      if (role === 'admin' || role === 'staff' || role === 'patient') {
        try {
          const doctors = await apiClient.doctors.getAll();
          const matchedDoctors = doctors.filter((d: any) =>
            d.full_name?.toLowerCase().includes(lowerQuery) ||
            d.specialization?.toLowerCase().includes(lowerQuery) ||
            d.employee_id?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedDoctors.map((d: any) => ({
            id: d.id,
            type: 'doctor' as const,
            title: `Dr. ${d.full_name}`,
            subtitle: d.specialization || 'Doctor',
            metadata: d.department || '',
            icon: Users,
          })));
        } catch (error) {
          console.error('Error searching doctors:', error);
        }
      }

      // Search Nurses
      if (role === 'admin' || role === 'staff') {
        try {
          const nurses = await apiClient.nurses.getAll();
          const matchedNurses = nurses.filter((n: any) =>
            n.full_name?.toLowerCase().includes(lowerQuery) ||
            n.employee_id?.toLowerCase().includes(lowerQuery) ||
            n.department?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedNurses.map((n: any) => ({
            id: n.id,
            type: 'nurse' as const,
            title: n.full_name,
            subtitle: 'Nurse',
            metadata: n.department || '',
            icon: Users,
          })));
        } catch (error) {
          console.error('Error searching nurses:', error);
        }
      }

      // Search Pharmacy/Medications
      if (role === 'admin' || role === 'doctor' || role === 'nurse' || role === 'staff') {
        try {
          const medications = await apiClient.pharmacy.getAll();
          const matchedMeds = medications.filter((m: any) =>
            m.medication_name?.toLowerCase().includes(lowerQuery) ||
            m.category?.toLowerCase().includes(lowerQuery) ||
            m.manufacturer?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedMeds.map((m: any) => ({
            id: m.id,
            type: 'pharmacy' as const,
            title: m.medication_name,
            subtitle: m.category || 'Medication',
            metadata: `Stock: ${m.stock_quantity || 0}`,
            icon: Pill,
          })));
        } catch (error) {
          console.error('Error searching pharmacy:', error);
        }
      }

      // Search Lab Tests
      if (role === 'admin' || role === 'doctor' || role === 'nurse' || role === 'staff') {
        try {
          const labTests = await apiClient.laboratory.getAll();
          const matchedTests = labTests.filter((l: any) =>
            l.test_name?.toLowerCase().includes(lowerQuery) ||
            l.patient_name?.toLowerCase().includes(lowerQuery) ||
            l.status?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedTests.map((l: any) => ({
            id: l.id,
            type: 'lab' as const,
            title: l.test_name,
            subtitle: l.patient_name || 'Lab Test',
            metadata: l.status || '',
            icon: TestTube,
          })));
        } catch (error) {
          console.error('Error searching lab tests:', error);
        }
      }

      // Search Billing/Invoices
      if (role === 'admin' || role === 'staff') {
        try {
          const invoices = await apiClient.billing.getAll();
          const matchedInvoices = invoices.filter((i: any) =>
            i.patient_name?.toLowerCase().includes(lowerQuery) ||
            i.invoice_number?.toLowerCase().includes(lowerQuery) ||
            i.status?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedInvoices.map((i: any) => ({
            id: i.id,
            type: 'billing' as const,
            title: `Invoice #${i.invoice_number}`,
            subtitle: i.patient_name || 'Billing',
            metadata: formatPeso(i.total_amount || 0),
            icon: DollarSign,
          })));
        } catch (error) {
          console.error('Error searching billing:', error);
        }
      }

      // Search EMR (Electronic Medical Records)
      if (role === 'admin' || role === 'doctor' || role === 'nurse') {
        try {
          const emrRecords = await apiClient.emr.getAll();
          const matchedEMR = emrRecords.filter((e: any) =>
            e.patient_name?.toLowerCase().includes(lowerQuery) ||
            e.diagnosis?.toLowerCase().includes(lowerQuery) ||
            e.chief_complaint?.toLowerCase().includes(lowerQuery)
          ).slice(0, 3);

          searchResults.push(...matchedEMR.map((e: any) => ({
            id: e.id,
            type: 'emr' as const,
            title: `EMR - ${e.patient_name}`,
            subtitle: e.diagnosis || 'Medical Record',
            metadata: new Date(e.visit_date).toLocaleDateString(),
            icon: FileText,
          })));
        } catch (error) {
          console.error('Error searching EMR:', error);
        }
      }

      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    setIsOpen(false);
    setQuery('');
    setResults([]);
    if (onResultClick) {
      onResultClick(result);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const getTypeColor = (type: string) => {
    const colors = {
      patient: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      appointment: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      doctor: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
      nurse: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300',
      pharmacy: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
      lab: 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300',
      billing: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
      emr: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder={placeholder || "Search patients, records, appointments..."}
          className="pl-10 pr-10 w-full"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 size-7"
            onClick={handleClear}
          >
            <X className="size-3" />
          </Button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && (
        <Card className="absolute top-full mt-2 w-full max-h-96 overflow-y-auto shadow-xl z-50 border-2">
          {loading && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              <div className="size-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && query.length >= 2 && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No results found for "{query}"
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="p-2">
              <div className="text-xs text-muted-foreground px-2 py-1 mb-1">
                Found {results.length} result{results.length !== 1 ? 's' : ''}
              </div>
              {results.map((result) => {
                const Icon = result.icon;
                return (
                  <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => handleResultClick(result)}
                    className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors flex items-start gap-3 group"
                  >
                    <div className="size-10 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="truncate">{result.title}</div>
                        <Badge variant="secondary" className={`text-xs ${getTypeColor(result.type)}`}>
                          {result.type}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground truncate">
                        {result.subtitle}
                      </div>
                      {result.metadata && (
                        <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Clock className="size-3" />
                          {result.metadata}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {query.length < 2 && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Type at least 2 characters to search
            </div>
          )}
        </Card>
      )}
    </div>
  );
}