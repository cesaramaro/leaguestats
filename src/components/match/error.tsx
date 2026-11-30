import Card from "@/components/ui/card";

const Error = () => {
  return (
    <Card className="flex h-[9.375rem] w-[43.75rem] center gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl">
      <p className="center font-bold text-white text-xl">Something went wrong... Try refreshing the page</p>
    </Card>
  );
};

export default Error;
