import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import { useTabs } from "@/components/hooks/useTabs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BOM_ITEMS_METHODS } from "@/consts/methods.consts.ts";
import { trueFalseTypoMapper, yesNoColorSchema, yesNoColorSchemaV2 } from "@/consts/schema.consts";
import { BOM_ITEMS_TAG } from "@/consts/tag.consts.ts";
import { currencyFormatter, dateFormatter } from "@/utils/utils.ts";
import { useFrappeGetCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useNavigate, useParams } from "react-router-dom";
import ProductionQtySelector from "./components/ProductionQtySelector";
import RawMaterialsTable from "./components/RawMaterialsTable";
import WorkOrdersTable from "./components/WorkOrdersTable";

const ViewBomItemPage = () => {
    const qtySelectorDisclosure = useDisclosure()

    const tabProps = useTabs("general")
    const { id } = useParams()
    const navigate = useNavigate()

    const swrKey = BOM_ITEMS_TAG.VIEW + id

    const { data: _data, isLoading } = useFrappeGetCall(BOM_ITEMS_METHODS.GET, { id }, id ? swrKey : null)

    const data = _.get(_data, "message", {})
    const rawMaterialTableData = get(data, 'items', [])
    const isActive = _.get(data, "is_active", false)


    const pageActions: PageHeaderActions = [
        {
            text: "Production",
            onClick: qtySelectorDisclosure.onOpen,
            hide: !isActive,
            buttonVariant: "default"
        },
    ]

    return (
        <>
            <ProductionQtySelector data={{ "id": id, "item_code": get(data, 'item') }} disclosure={qtySelectorDisclosure} />

            <PageHeader enableBackButton isLoading={isLoading} title={data?.name} subtitle="BOM Item"
                actions={pageActions} />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="production">
                            Production Information
                        </TabsTrigger>
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                        <TupleCard isLoading={isLoading} title="Item Information">
                            <TupleCardLine type="link" title="Item Code" onLinkClick={() => navigate(`/app/item-master/${data?.item}`)}
                                value={data?.item} />
                            <TupleCardLine title="Item Name" 
                                value={data?.item_name} />
                            <TupleCardLine title="Active"
                                type="badge"
                                colorSchema={get(yesNoColorSchemaV2, data?.is_active)}
                                value={get(trueFalseTypoMapper, data?.is_active)} />
                            <TupleCardLine title="UOM"
                                value={data?.uom} />
                            <TupleCardLine title="Quantity"
                                value={data?.quantity} />
                            <TupleCardLine title="Total Cost"
                                value={currencyFormatter(data?.total_cost)} />

                        </TupleCard>

                        <TupleCard isLoading={isLoading} title="Document Information">
                            <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                            <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                            <TupleCardLine title="Owner" value={data?.owner} />
                            <TupleCardLine title="Modified By" value={data?.modified_by} />
                        </TupleCard>
                    </div>

                    <div>
                        <Panel title="Raw Materials">
                            <RawMaterialsTable tableData={rawMaterialTableData} loading={isLoading} />
                        </Panel>
                    </div>

                </TabsContent>

                <TabsContent value="production" className="mt-3">
                    <Panel title="">
                        <WorkOrdersTable id={id} />
                    </Panel>
                </TabsContent>

            </Tabs>
        </>
    )
}


export default ViewBomItemPage