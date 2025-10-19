import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Trash2, AlertCircle } from 'lucide-react';

interface Props {
  onUpdate: () => void;
}

interface ChildWithParent {
  id: string;
  first_name: string;
  surname: string;
  age: number;
  gender: string;
  school: string;
  parent_id: string;
  hiv_status: string | null;
}

export default function UserManagement({ onUpdate }: Props) {
  const [children, setChildren] = useState<ChildWithParent[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setChildren(data);
    }
    setLoading(false);
  };

  const handleDelete = async (childId: string, parentId: string) => {
    const { error: childError } = await supabase
      .from('children')
      .delete()
      .eq('id', childId);

    if (childError) {
      alert('Failed to delete child record');
      return;
    }

    const { data: otherChildren } = await supabase
      .from('children')
      .select('id')
      .eq('parent_id', parentId);

    if (!otherChildren || otherChildren.length === 0) {
      await supabase.auth.admin.deleteUser(parentId);
    }

    setDeleteConfirm(null);
    fetchChildren();
    onUpdate();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Manage Users</h2>

      {children.length === 0 ? (
        <p className="text-gray-600 text-center py-8">No children registered yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Age</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Gender</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">School</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">HIV Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {children.map((child) => (
                <tr key={child.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    {child.first_name} {child.surname}
                  </td>
                  <td className="py-3 px-4">{child.age}</td>
                  <td className="py-3 px-4">{child.gender}</td>
                  <td className="py-3 px-4">{child.school}</td>
                  <td className="py-3 px-4">
                    {child.hiv_status ? (
                      <span className="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        {child.hiv_status}
                      </span>
                    ) : (
                      <span className="text-gray-400">Not set</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {deleteConfirm === child.id ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleDelete(child.id, child.parent_id)}
                          className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="text-sm bg-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(child.id)}
                        className="text-red-600 hover:text-red-800 p-2 rounded hover:bg-red-50"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 flex items-start space-x-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800">
          <p className="font-medium mb-1">Deletion Policy</p>
          <p>When you delete a child, their health records are automatically removed. If this is the parent's only child, the parent account will also be deleted.</p>
        </div>
      </div>
    </div>
  );
}
