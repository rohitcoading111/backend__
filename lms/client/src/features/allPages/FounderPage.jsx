import FounderSection from "./components/FounderSection";
import SEO from "../../components/SEO.jsx";

const FounderPage = () => {
  return (
    <main>
      <SEO
        title="Rohit Pandey | Founder of LearnHub"
        description="Meet Rohit Pandey, founder of LearnHub, and learn about the people and mission behind the online learning platform."
        path="/founder"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Founder", path: "/founder" },
        ]}
      />
      <FounderSection />
    </main>
  );
};

export default FounderPage;