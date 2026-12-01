import React from 'react';
import authService from '../../../services/authService';
import { useNavigate } from 'react-router-dom';
import { BsArrowBarRight } from "react-icons/bs";

const UserDropdown = () => {
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="
          bg-blue-700 text-white
          h-10 w-10
          rounded-full
          flex items-center justify-center
          hover:bg-blue-800
          transition
        "
      >
        GL
      </button>

      {open && (
        <div
          className="
            absolute right-0 mt-2
            w-48
            bg-white dark:bg-gray-800
            rounded-lg
            shadow-lg
            border
            overflow-hidden
            z-50
          "
        >
          <div className="px-4 py-3 border-b">
            <p className="font-semibold">Glauco</p>
            <p className="text-sm text-gray-500">
              Administrador
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="
              w-full
              flex items-center gap-2
              px-4 py-3
              hover:bg-gray-100
              dark:hover:bg-gray-700
            "
          >
            Logout
            <BsArrowBarRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;