import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import DipReadingList from "@/components/pages/dip-reading/components/DipReadingList.tsx";
import Modal from "@/components/common/modal/Modal.tsx";
import useDisclosure from "@/components/hooks/useDisclosure.tsx";
import AddDipReadingModelForm from "@/components/pages/dip-reading/components/AddDipReadingModelForm.tsx";
import { useTabs } from "@/components/hooks/useTabs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Panel } from "@/components/common/panel/Panel";
import { useFrappeGetCall } from "frappe-react-hooks";
import { DIP_READING } from "@/consts/methods.consts";
import _ from "lodash";
import { useEffect, useRef } from "react";
import { DIP_READING_TAGS } from "@/consts/tag.consts";

const DipReadingListPage = () => {
    const { isOpen, setIsOpen, onOpen, onClose } = useDisclosure()

    const tabProps = useTabs("");
    const initializedRef = useRef(false);

    const { data, isLoading } = useFrappeGetCall(DIP_READING.WAREHOUSE_LIST_FOR_TABS, {}, DIP_READING_TAGS.WAREHOUSE_LIST_FOR_TABS)
    const warehouseList = _.get(data, "message", [])

    useEffect(() => {
        if (warehouseList?.length > 0 && !initializedRef.current) {
            const defaultTab = warehouseList[0]?.warehouse_id || "";
            if (defaultTab) {
                tabProps.onValueChange(defaultTab);
                initializedRef.current = true;
            }
        }
    }, [warehouseList, tabProps]);

    const handleSuccess = (warehouseId: any) => {
        if (warehouseId) {
            tabProps.onValueChange(warehouseId);
        }
    };

    const pageActions: PageHeaderActions = [
        {
            text: "Add Dip Reading",
            onClick: onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Dip Reading" subtitle="Stock" enableBackButton actions={pageActions} />

            <Modal isOpen={isOpen} onOpen={setIsOpen} hideCancelButton modalDialogTrigger={false}
                className="sm:max-w-xl"
                title={"Add Dip Reading"}
                hidePrimaryButton>
                <AddDipReadingModelForm onClose={onClose} onSuccess={handleSuccess} />
            </Modal>

            {!isLoading && warehouseList.length > 0 && (<Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        {warehouseList.map((warehouse: any) => (
                            <TabsTrigger key={warehouse.warehouse_id} value={warehouse.warehouse_id}>
                                {warehouse.warehouse_name}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Panel>

                {warehouseList.map((warehouse: any) => (
                    <TabsContent key={warehouse.warehouse_id} value={warehouse.warehouse_id} className="">
                        <DipReadingList warehouseId={warehouse.warehouse_id} />
                    </TabsContent>
                ))}
            </Tabs>)}

        </>
    )
}

export default DipReadingListPage