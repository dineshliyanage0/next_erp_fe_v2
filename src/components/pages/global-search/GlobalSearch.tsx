import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import SalesInvoicesSearchResult from "@/components/pages/global-search/components/SalesInvoicesSearchResult.tsx";
import { useParams } from "react-router-dom";
import ServiceInvoiceListSearchResult from "@/components/pages/global-search/components/ServiceInvoiceListResult.tsx";
import PaymentEntrySearchResult from "./components/PaymentEntrySearchResult";
import PurchaseInvoiceSearchResult from "./components/PurchaseInvoiceSearchResult";
import PurchaseReceiptsSearchResult from "./components/PurchaseReceiptsSearchResult";
import PurchaseOrderSearchResult from "./components/PurchaseOrderSearchResult";
import ShiftSearchResult from "./components/ShiftSearchResult";
import ItemsSearchResult from "./components/ItemSearchResult";
import VehicleSearchResult from "./components/VehicleSearchResult";


const GlobalSearch = () => {
    const { id } = useParams();

    return (
        <>
            <PageHeader title={`Search Results for ${id}`} subtitle={"Global Search"} />

            <SalesInvoicesSearchResult />
            <ServiceInvoiceListSearchResult />
            <PaymentEntrySearchResult />
            <PurchaseInvoiceSearchResult />
            <PurchaseReceiptsSearchResult />
            <PurchaseOrderSearchResult />
            <ShiftSearchResult />
            <ItemsSearchResult />
            <VehicleSearchResult/>
        </>
    )
}

export default GlobalSearch