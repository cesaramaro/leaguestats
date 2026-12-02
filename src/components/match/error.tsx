import Card from "@/components/ui/card";

interface ErrorProps {
  color?: string;
}

const Error = ({ color }: ErrorProps) => {
  return (
    <Card
      className="flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-3 w-full md:h-150 md:w-700 center md:gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl"
      color={color}
    >
      <p className="center font-bold text-white text-xl">Something went wrong... Try refreshing the page</p>
    </Card>
  );
};

export default Error;
