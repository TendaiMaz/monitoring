import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface Props {
  onSuccess: () => void;
}

type Step = 'parent-info' | 'personal-info' | 'health-info';

export default function CreateAccountForm({ onSuccess }: Props) {
  const [step, setStep] = useState<Step>('parent-info');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [parentEmail, setParentEmail] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [parentId, setParentId] = useState('');

  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [address, setAddress] = useState('');
  const [age, setAge] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [school, setSchool] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [email, setEmail] = useState('');

  const [ageGroup, setAgeGroup] = useState<'0-5' | '6+'>('6+');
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
  const [hivStatus, setHivStatus] = useState('');

  const handleParentInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parentEmail,
        password: parentPassword,
      });

      if (signUpError) throw signUpError;
      if (!data.user) throw new Error('Failed to create parent account');

      setParentId(data.user.id);
      setStep('personal-info');
    } catch (err: any) {
      setError(err.message || 'Failed to create parent account');
    } finally {
      setLoading(false);
    }
  };

  const handlePersonalInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('health-info');
  };

  const handleHealthInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: childData, error: childError } = await supabase
        .from('children')
        .insert({
          parent_id: parentId,
          first_name: firstName,
          surname: surname,
          address: address,
          age: parseInt(age),
          phone_number: phoneNumber,
          school: school,
          gender: gender,
          email: email || null,
          hiv_status: hivStatus || null,
        })
        .select()
        .single();

      if (childError) throw childError;

      if (parseInt(age) >= 6) {
        const { error: healthError } = await supabase
          .from('health_records_6_plus')
          .insert({
            child_id: childData.id,
            weight: parseFloat(weight),
            height: parseFloat(height),
            bmi: bmi ? parseFloat(bmi) : null,
            water_content: waterContent ? parseFloat(waterContent) : null,
            fat_content: fatContent ? parseFloat(fatContent) : null,
            waist_circumference: waistCircumference ? parseFloat(waistCircumference) : null,
            blood_pressure: bloodPressure || null,
            blood_glucose: bloodGlucose ? parseFloat(bloodGlucose) : null,
          });

        if (healthError) throw healthError;
      } else {
        const { error: healthError } = await supabase
          .from('health_records_0_to_5')
          .insert({
            child_id: childData.id,
            weight: parseFloat(weight),
            height: parseFloat(height),
            muac: muac ? parseFloat(muac) : null,
            edema: edema || null,
            z_score: zScore ? parseFloat(zScore) : null,
          });

        if (healthError) throw healthError;
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to create child account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Create New Account</h2>

      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
            step === 'parent-info' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            1
          </div>
          <div className={`h-1 w-24 ${
            step !== 'parent-info' ? 'bg-blue-600' : 'bg-gray-200'
          }`}></div>
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
            step === 'personal-info' ? 'bg-blue-600 text-white' : step === 'health-info' ? 'bg-gray-200 text-gray-600' : 'bg-gray-200 text-gray-600'
          }`}>
            2
          </div>
          <div className={`h-1 w-24 ${
            step === 'health-info' ? 'bg-blue-600' : 'bg-gray-200'
          }`}></div>
          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
            step === 'health-info' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
          }`}>
            3
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {step === 'parent-info' && (
        <form onSubmit={handleParentInfoSubmit} className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800">Parent Account Information</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Parent Email</label>
            <input
              type="email"
              required
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Parent Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={parentPassword}
              onChange={(e) => setParentPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center space-x-2 w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <span>{loading ? 'Creating...' : 'Next'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      )}

      {step === 'personal-info' && (
        <form onSubmit={handlePersonalInfoSubmit} className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800">Child Personal Information</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Surname</label>
              <input
                type="text"
                required
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
              <input
                type="number"
                required
                min="0"
                max="18"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  const ageNum = parseInt(e.target.value);
                  if (ageNum >= 0 && ageNum <= 5) {
                    setAgeGroup('0-5');
                  } else {
                    setAgeGroup('6+');
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">School</label>
            <input
              type="text"
              required
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setStep('parent-info')}
              className="flex items-center justify-center space-x-2 flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              className="flex items-center justify-center space-x-2 flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      )}

      {step === 'health-info' && (
        <form onSubmit={handleHealthInfoSubmit} className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800">Health Information ({ageGroup === '0-5' ? '0-5 Years' : '6+ Years'})</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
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

          {ageGroup === '6+' ? (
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
            <label className="block text-sm font-medium text-gray-700 mb-2">HIV Status (Admin Only)</label>
            <input
              type="text"
              value={hivStatus}
              onChange={(e) => setHivStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="Leave blank if not applicable"
            />
          </div>

          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setStep('personal-info')}
              className="flex items-center justify-center space-x-2 flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center space-x-2 flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <Check className="w-5 h-5" />
              <span>{loading ? 'Creating...' : 'Create Account'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
