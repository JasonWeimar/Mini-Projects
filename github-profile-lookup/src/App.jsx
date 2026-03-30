import { useGithubUser } from "./hooks/useGithubUser";
import SearchForm from "./components/SearchForm";
import StatusMessage from "./components/StatusMessage";
import ProfileCard from "./components/ProfileCard";

export default function App() {
  const { userData, status, fetchUser } = useGithubUser();

  return (
    <>
      <h1>
        GitHub <span>Profile</span> Lookup
      </h1>
      <SearchForm onSearch={fetchUser} />
      <StatusMessage msg={status.msg} type={status.type} />
      {userData && <ProfileCard userData={userData} />}
    </>
  );
}
