import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "@/app/store";
import { ColorModeProvider } from "@/context/ColorModeContext";
import { SnackbarProvider } from "@/context/SnackbarContext";
import { AuthDialogProvider } from "@/context/AuthDialogContext";
import App from "@/App";
import "@/styles/app.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ColorModeProvider>
        <BrowserRouter>
          <SnackbarProvider>
            <AuthDialogProvider>
              <App />
            </AuthDialogProvider>
          </SnackbarProvider>
        </BrowserRouter>
      </ColorModeProvider>
    </Provider>
  </React.StrictMode>,
);
