import "./Navbar.css";

function Navbar({ onLogout }: { onLogout: () => void }) {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        Candidate Search
      </div>

      <div className="navbar-user">
        <span>Recruiter</span>

        <button onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;