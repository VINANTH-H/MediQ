import { Outlet } from "react-router-dom";
import SideBar from "../Components/SideBar";

function UserLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-150">
      <SideBar />
      <main className="flex-1 p-8 min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-150">
        <Outlet />
      </main>
    </div>
  );
}

export default UserLayout;