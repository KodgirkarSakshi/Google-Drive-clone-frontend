import { NavLink, useNavigate } from "react-router-dom";
import {
  FaFolder,
  FaShareAlt,
  FaStar,
  FaTrash,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import supabase from "../utils/supabaseClient";

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem("user");
      navigate("/login");
    } catch (error) {
      console.error("Error logging out:", error.message);
    }
  };

  const menuItems = [
    { to: "my-drive", icon: <FaFolder />, label: "My Drive" },
    { to: "shared", icon: <FaShareAlt />, label: "Shared" },
    { to: "starred", icon: <FaStar />, label: "Starred" },
    { to: "trash", icon: <FaTrash />, label: "Trash" },
    { to: "settings", icon: <FaCog />, label: "Settings" },
  ];

  return (
    <div className="w-64 h-screen bg-white shadow-lg flex flex-col">
      <h2 className="text-2xl font-bold p-6 border-b">Drive Clone</h2>
      <nav className="flex-1 p-4">
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-lg mb-2 transition-colors ${
                isActive
                  ? "bg-blue-100 text-blue-600 font-semibold"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full text-left px-4 py-2 rounded-lg text-red-600 hover:bg-red-100"
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
