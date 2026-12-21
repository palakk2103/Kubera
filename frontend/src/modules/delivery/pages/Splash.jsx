import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/delivery/dashboard", { replace: true });
  }, [navigate]);

  return null;
};

export default Splash;
