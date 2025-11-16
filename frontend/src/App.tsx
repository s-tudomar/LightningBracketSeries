import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { SeriesList } from "./components/SeriesList";
import { SeriesDetail } from "./components/SeriesDetail";
import { Learn } from "./views/Learn";
import { Toaster } from "sonner";

function App() {
    return (
        <BrowserRouter>
            <Layout>
                <Routes>
                    <Route path="/" element={<SeriesList />} />
                    <Route path="/series/:id" element={<SeriesDetail />} />
                    <Route path="/learn" element={<Learn />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Layout>
            <Toaster theme="dark" position="bottom-right" />
        </BrowserRouter>
    );
}

export default App;
