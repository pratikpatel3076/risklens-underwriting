import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Switch } from "wouter";
import Layout from "./components/Layout.jsx";
import CommandCenter from "./pages/CommandCenter.jsx";
import Analyzer from "./pages/Analyzer.jsx";
import Monitoring from "./pages/Monitoring.jsx";
import Fairness from "./pages/Fairness.jsx";
import Fraud from "./pages/Fraud.jsx";
import Audit from "./pages/Audit.jsx";
import SettingsPage from "./pages/Settings.jsx";
import NotFound from "./pages/NotFound.jsx";

const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={client}>
      <Layout>
        <Switch>
          <Route path="/" component={CommandCenter} />
          <Route path="/analyzer" component={Analyzer} />
          <Route path="/monitoring" component={Monitoring} />
          <Route path="/fairness" component={Fairness} />
          <Route path="/fraud" component={Fraud} />
          <Route path="/audit" component={Audit} />
          <Route path="/settings" component={SettingsPage} />
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </QueryClientProvider>
  );
}
