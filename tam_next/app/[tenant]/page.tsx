import LoginForm from "./_components/LoginForm";

export default function Home() {

  return (
    <div className="flex w-full h-screen bg-cover bg-[url('/login_banner.svg')]"
      style={{ backgroundImage: `url('/login_banner.svg')` }}
    >
      <LoginForm />
    </div>
  );
}
