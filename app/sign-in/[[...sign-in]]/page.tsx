import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-indigo-50">
      <div className="flex flex-col items-center gap-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Adapted</h1>
          <p className="text-gray-500 mt-1">AI workflow automation for PMs</p>
        </div>
        <SignIn />
      </div>
    </div>
  );
}
