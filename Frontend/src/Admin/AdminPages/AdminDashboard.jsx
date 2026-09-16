import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminStats, fetchPendingDoctors , rejectDoctor,approveDoctor} from "../../Slices/adminSlice";

const AdminDashboard = () => {
  const dispatch = useDispatch();
  
  const { stats, pendingDoctors, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAdminStats());
    dispatch(fetchPendingDoctors());
  }, [dispatch]);

  if (loading) return <p>Loading Dashboard...</p>;

  return (
    <div>
      <h1>Admin Dashboard</h1>

      {/* 1. STATS SECTION (Plain Text) */}
      <div>
        <h2>Platform Stats</h2>
        <p>Total Patients: {stats?.totalPatients || 0}</p>
        <p>Verified Doctors: {stats?.totalVerifiedDoctors || 0}</p>
        <p>Total Bookings: {stats?.totalAppointments || 0}</p>
      </div>

      <hr />

      {/* 2. PENDING APPROVALS QUEUE (Plain Table) */}
      <div>
        <h2>Pending Doctor Approvals</h2>
        
        {pendingDoctors.length === 0 ? (
          <p>No pending doctors at the moment.</p>
        ) : (
          <table border="1">
            <thead>
              <tr>
                <th>Doctor Name</th>
                <th>Specialization</th>
                <th>Hospital</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingDoctors.map((doc) => (
                <tr key={doc._id}>
                  <td>{doc.name}</td>
                  <td>{doc.specialization}</td>
                  <td>{doc.hospital}</td>
                  <td>
                    <button onClick={() => dispatch(approveDoctor(doc._id))}>Approve</button>
                    <button onClick={() => dispatch(rejectDoctor(doc._id))}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
    </div>
  );
};

export default AdminDashboard;
