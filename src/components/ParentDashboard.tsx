import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { LogOut, Calendar } from 'lucide-react';

interface Child {
  id: string;
  first_name: string;
  surname: string;
  age: number;
  gender: string;
  school: string;
  phone_number: string;
}

interface HealthRecord6Plus {
  id: string;
  weight: number;
  height: number;
  bmi: number | null;
  water_content: number | null;
  fat_content: number | null;
  waist_circumference: number | null;
  blood_pressure: string | null;
  blood_glucose: number | null;
  consultation_date: string;
  notes: string | null;
}

interface HealthRecord0to5 {
  id: string;
  weight: number;
  height: number;
  muac: number | null;
  edema: string | null;
  z_score: number | null;
  consultation_date: string;
  notes: string | null;
}

type CombinedHealthRecord = (HealthRecord6Plus | HealthRecord0to5) & {
  child_name: string;
  child_age: number;
};

export default function ParentDashboard() {
  const [children, setChildren] = useState<Child[]>([]);
  const [healthRecords, setHealthRecords] = useState<CombinedHealthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { signOut, user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);

    const { data: childrenData, error: childrenError } = await supabase
      .from('children')
      .select('id, first_name, surname, age, gender, school, phone_number')
      .eq('parent_id', user?.id);

    if (childrenError) {
      console.error('Error fetching children:', childrenError);
      setLoading(false);
      return;
    }

    setChildren(childrenData || []);

    const allRecords: CombinedHealthRecord[] = [];

    for (const child of childrenData || []) {
      if (child.age >= 6) {
        const { data: records6Plus } = await supabase
          .from('health_records_6_plus')
          .select('*')
          .eq('child_id', child.id)
          .order('consultation_date', { ascending: false });

        if (records6Plus) {
          allRecords.push(
            ...records6Plus.map(record => ({
              ...record,
              child_name: `${child.first_name} ${child.surname}`,
              child_age: child.age,
            }))
          );
        }
      } else {
        const { data: records0to5 } = await supabase
          .from('health_records_0_to_5')
          .select('*')
          .eq('child_id', child.id)
          .order('consultation_date', { ascending: false });

        if (records0to5) {
          allRecords.push(
            ...records0to5.map(record => ({
              ...record,
              child_name: `${child.first_name} ${child.surname}`,
              child_age: child.age,
            }))
          );
        }
      }
    }

    allRecords.sort((a, b) =>
      new Date(b.consultation_date).getTime() - new Date(a.consultation_date).getTime()
    );

    setHealthRecords(allRecords);
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const isRecord6Plus = (record: CombinedHealthRecord): record is HealthRecord6Plus & { child_name: string; child_age: number } => {
    return 'bmi' in record;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-cyan-600 p-2 rounded-lg">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">Parent Portal</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">My Children's Health Records</h1>

        {loading ? (
          <div className="bg-white rounded-xl shadow-sm p-8">
            <p className="text-gray-600">Loading...</p>
          </div>
        ) : children.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-600">No children registered under your account.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {children.map((child) => (
                <div key={child.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {child.first_name} {child.surname}
                  </h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">Age:</span> {child.age} years</p>
                    <p><span className="font-medium">Gender:</span> {child.gender}</p>
                    <p><span className="font-medium">School:</span> {child.school}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800">Health Consultation History</h2>
                <p className="text-sm text-gray-600 mt-1">Most recent consultations shown first</p>
              </div>

              {healthRecords.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-600">No health records available yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Child</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Date</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Weight (kg)</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Height (cm)</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {healthRecords.map((record) => (
                        <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-6 font-medium text-gray-800">
                            {record.child_name}
                          </td>
                          <td className="py-4 px-6 text-gray-600">
                            {formatDate(record.consultation_date)}
                          </td>
                          <td className="py-4 px-6 text-gray-600">{record.weight}</td>
                          <td className="py-4 px-6 text-gray-600">{record.height}</td>
                          <td className="py-4 px-6">
                            <div className="text-sm text-gray-600">
                              {isRecord6Plus(record) ? (
                                <div className="space-y-1">
                                  {record.bmi && <p>BMI: {record.bmi}</p>}
                                  {record.water_content && <p>Water: {record.water_content}%</p>}
                                  {record.fat_content && <p>Fat: {record.fat_content}%</p>}
                                  {record.blood_pressure && <p>BP: {record.blood_pressure}</p>}
                                  {record.blood_glucose && <p>Glucose: {record.blood_glucose} mg/dL</p>}
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  {record.muac && <p>MUAC: {record.muac} cm</p>}
                                  {record.z_score && <p>Z-Score: {record.z_score}</p>}
                                  {record.edema && <p>Edema: {record.edema}</p>}
                                </div>
                              )}
                              {record.notes && (
                                <p className="mt-2 text-gray-500 italic">{record.notes}</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
