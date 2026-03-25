import { Toaster } from "@/components/ui/sonner";
import RouterConfigs from "@/routes/route-configs.tsx";
import { useLocalStorage } from "@uidotdev/usehooks";
import { FrappeProvider } from "frappe-react-hooks";
import { get } from "lodash";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import ConfirmationDialog from "./components/common/confirmation-dialog/ConfirmationDialog.tsx";
import { ShadcnVersionProvider } from "./components/providers/ShadcnVersionProvider.tsx";
import store from "./store/store.ts";
import { removeProtocol } from "./utils/utils.ts";

function App() {
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = import.meta.env.PROD ? get(storeValue, 'url', '') : import.meta.env.VITE_BASE_URL
    const siteName = import.meta.env.PROD ? url : import.meta.env.VITE_SITE_NAME
    const socketPort = import.meta.env.PROD ? '443' : import.meta.env.VITE_SOCKET_PORT

    return (
        <ShadcnVersionProvider>
            <Provider store={store}>
                <FrappeProvider
                    socketPort={socketPort}
                    siteName={removeProtocol(siteName)}
                    url={url} enableSocket={true}>
                    <BrowserRouter>
                        <RouterConfigs />
                        <Toaster position="top-center" richColors theme="light" />
                        <ConfirmationDialog />
                    </BrowserRouter>
                </FrappeProvider>
            </Provider>
        </ShadcnVersionProvider>
    )
}

export default App;
