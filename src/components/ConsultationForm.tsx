import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Props {
  onSuccess: () => void;
}

interface Child {
  id: string;
  first_name: string;
  surname: string;
  age: number;
}

export default function ConsultationForm({ onSuccess }: Props) {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bmi, setBmi] = useState('');
  const [waterContent, setWaterContent] = useState('');
  const [fatContent, setFatContent] = useState('');
  const [waistCircumference, setWaistCircumference] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [bloodGlucose, setBloodGlucose] = useState('');
  const [muac, setMuac] = useState('');
  const [edema, setEdema] = useState('');
  const [zScore, setZScore] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    const { data, error } = await supabase
      .from('children')
      .select('id, first_name, surname, age')
      .order('first_name');

    if (!error && data) {
      setChildren(data);
    }
  };

  const handleChildSelect = (childId: string) => {
    setSelectedChildId(childId);
    const child = children.find(c => c.id === childId);
    setSelectedChild(child || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChild) return;

    setError('');
    setLoading(true);

    try {
      if (selectedChild.age >= 6) {
        const { error: healthError } = await supabase
          .from('health_records_6_plus')
          .insert({
            child_id: selectedChild.id,
            weight: parseFloat(weight),
            height: parseFloat(height),
            bmi: bmi ? parseFloat(bmi) : null,
            water_content: waterContent ? parseFloat(waterContent) : null,
            fat_content: fatContent ? parseFloat(fatContent) : null,
            waist_circumference: waistCircumference ? parseFloat(waistCircumference) : null,
            blood_pressure: bloodPressure || null,
            blood_glucose: bloodGlucose ? parseFloat(bloodGlucose) : null,
            notes: notes || null,
            created_by: user?.id,
          });

        if (healthError) throw healthError;
      } else {
        const { error: healthError } = await supabase
          .from('health_records_0_to_5')
          .insert({
            child_id: selectedChild.id,
            weight: parseFloat(weight),
            height: parseFloat(height),
            muac: muac ? parseFloat(muac) : null,
            edema: edema || null,
            z_score: zScore ? parseFloat(zScore) : null,
            notes: notes || null,
            created_by: user?.id,
          });

        if (healthError) throw healthError;
      }

      resetForm();
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to add consultation');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedChildId('');
    setSelectedChild(null);
    setWeight('');
    setHeight('');
    setBmi('');
    setWaterContent('');
    setFatContent('');
    setWaistCircumference('');
    setBloodPressure('');
    setBloodGlucose('');
    setMuac('');
    setEdema('');
    setZScore('');
    setNotes('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Add Consultation Data</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Child</label>
          <select
            required
            value={selectedChildId}
            onChange={(e) => handleChildSelect(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">Choose a child...</option>
            {children.map(child => (
              <option key={child.id} value={child.id}>
                {child.first_name} {child.surname} (Age: {child.age})
              </option>
            ))}
          </select>
        </div>

        {selectedChild && (
          <>
            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
              <p className="text-sm text-blue-800">
                Age Group: <strong>{selectedChild.age >= 6 ? '6+ Years' : '0-5 Years'}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            {selectedChild.age >= 6 ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">BMI</label>
                    <input
                      type="number"
                      step="0.01"
                      value={bmi}
                      onChange={(e) => setBmi(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Water Content (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={waterContent}
                      onChange={(e) => setWaterContent(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fat Content (%)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={fatContent}
                      onChange={(e) => setFatContent(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Waist Circumference (cm)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={waistCircumference}
                      onChange={(e) => setWaistCircumference(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Blood Pressure</label>
                    <input
                      type="text"
                      placeholder="120/80"
                      value={bloodPressure}
                      onChange={(e) => setBloodPressure(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Blood Glucose (mg/dL)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={bloodGlucose}
                      onChange={(e) => setBloodGlucose(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">MUAC (cm)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={muac}
                      onChange={(e) => setMuac(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Z-Score</label>
                    <input
                      type="number"
                      step="0.01"
                      value={zScore}
                      onChange={(e) => setZScore(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Edema</label>
                  <input
                    type="text"
                    value={edema}
                    onChange={(e) => setEdema(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                placeholder="Add any additional notes about this consultation..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Adding Consultation...' : 'Add Consultation'}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
