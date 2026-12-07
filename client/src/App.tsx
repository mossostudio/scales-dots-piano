import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { ScaleFingering, ScaleIllustration, ScalePlay } from "./pages/ScaleQuestion";
import { SCALE_ROWS } from "./components/scales/scaleData";
import { LanguageProvider } from "./components/scales/i18n";

/** Every scale shares one set of routes. Question 2 shows the illustration and
 *  question 3 shows the fingering, which is the order the learner sees.
 *
 *  This returns a flat array of Route elements on purpose: `Switch` inspects its
 *  direct children for a `path`, so wrapping them in a component would make the
 *  wrapper match every URL and leave the redirects below unreachable.
 */
function scaleRoutes() {
  return SCALE_ROWS.flatMap(row => [
    <Route key={`${row.slug}-play`} path={`${row.basePath}/play`}>
      {() => <ScalePlay slug={row.slug} />}
    </Route>,
    <Route key={`${row.slug}-q2`} path={`${row.basePath}/question2`}>
      {() => <ScaleIllustration slug={row.slug} />}
    </Route>,
    <Route key={`${row.slug}-q3`} path={`${row.basePath}/question3`}>
      {() => <ScaleFingering slug={row.slug} />}
    </Route>,
  ]);
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      {scaleRoutes()}
      {/* D major used to live at the site root; keep old bookmarks working. */}
      <Route path="/play">{() => <Redirect to="/d-major/play" />}</Route>
      <Route path="/question2">{() => <Redirect to="/d-major/question2" />}</Route>
      <Route path="/question3">{() => <Redirect to="/d-major/question3" />}</Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <TooltipProvider>
          <ErrorBoundary>
            <Router />
          </ErrorBoundary>
          <Toaster />
        </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
