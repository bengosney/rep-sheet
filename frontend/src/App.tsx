import { BrowserRouter, Route, Routes } from "react-router-dom";

function HelloWorld() {
  return <h1>Hello World</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HelloWorld />} />
      </Routes>
    </BrowserRouter>
  );
}
