import Screen from './_components/screens/Dashboard';

// Client-rendered after the admin session check; navigations into the admin are not instant by design.
export const instant = false;

export default function Page() {
  return <Screen />;
}
