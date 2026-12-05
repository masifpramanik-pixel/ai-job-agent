export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b1020",
      color: "white",
      padding: "40px 20px",
      fontFamily: "Arial, sans-serif",
      textAlign: "center"
    }}>
      <h1 style={{fontSize: "36px"}}>
        AI Job Agent
      </h1>

      <p style={{color: "#b8c3d9"}}>
        Your AI-powered career assistant
      </p>

      <input
        placeholder="Search jobs by title or country"
        style={{
          width: "90%",
          maxWidth: "450px",
          padding: "15px",
          borderRadius: "10px",
          border: "1px solid #475569",
          marginTop: "25px"
        }}
      />

      <p style={{marginTop: "30px"}}>
        Find jobs. Build your CV. Prepare applications.
      </p>

      <button style={{
        padding: "14px 25px",
        background: "#16a34a",
        color: "white",
        border: "none",
        borderRadius: "8px",
        marginTop: "15px"
      }}>
        Get Started
      </button>
    </main>
  );
}
