import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, {
    EditableTupleCardLineDropdownProps,
    EditableTupleCardLineSearchableSelectProps,
    EditableTupleCardLineTextProps
} from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useConfirmationDialog } from "@/components/hooks/useConfirmationDialog.tsx";
import { useFormikX } from "@/components/hooks/useFormikX.tsx";
import { useObjChange } from "@/components/hooks/useObjChange.ts";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { useTabs } from "@/components/hooks/useTabs";
import { htmlSanitizer } from "@/components/libs/libs";
import ItemPricesListTable from "@/components/pages/item-master/components/ItemPricesListTable.tsx";
import StockLevelsDataTable from "@/components/pages/item-master/components/StockLevelsDataTable.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ASSETS, ITEM_MASTER } from "@/consts/methods.consts.ts";
import { yesNoOptions } from "@/consts/schema.consts";
import { ITEM_MASTER_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter, frappeErrorHandlerV2, stringIsEmpty } from "@/utils/utils.ts";
import { Error } from "frappe-js-sdk/lib/frappe_app/types";
import { keyInvalidator, useFrappeDeleteDoc, useFrappeGetCall, useFrappeUpdateDoc } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";
import ItemGlAccountDetermincationsTable from "../item-groups/components/ItemGlAccountDetermincationsTable";
import ItemStockLedger from "./components/ItemStockLedger";
import { ItemTaxTable } from "./components/ItemTaxTable";
import { ReOrderLevelTable } from "./components/ReOrderLevelTable";
import StatCards from "./components/StatCards";

const ViewItemMasterPage = () => {

    const tabProps = useTabs("general")
    const navigate = useNavigate()
    const location = useLocation();
    const id = decodeURIComponent(location.pathname.replace(/^\/app\/item-master\//, ""));

    const swrKey: any = id ? useSwrKey(ITEM_MASTER_TAGS.ITEM_MASTER_VIEW, [id]) : null

    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()

    const { data: _data, isLoading: isTaxLoading, isValidating }: any = useFrappeGetCall(ITEM_MASTER.GET_ITEM_TAX_INFO,
        { itemCode: id }, ITEM_MASTER_TAGS.TAX_INFO + id)

    const { data: _itemData, isLoading }: any = useFrappeGetCall(
        ITEM_MASTER.GET,
        { id: id },
        swrKey
    )

    const { deleteDoc } = useFrappeDeleteDoc()
    const { data: ItemGroup } = useFrappeGetCall(ITEM_MASTER.GET_ITEM_GROUP_LIST)
    const { updateDoc } = useFrappeUpdateDoc()

    const loadingState = isLoading || isTaxLoading || isValidating
    const data = get(_itemData, 'message', {})
    const itemTaxData = get(_data, 'message', {})

    const onUpdateDoc = (values: any) => {
        if (id) {
            toast.promise(updateDoc("Item", id, values), {
                loading: "Updating...",
                error: (error: Error) => {
                    return frappeErrorHandlerV2(error)
                },
                success(res) {
                    const itemCode = get(res, 'item_code', null)

                    if (itemCode) {
                        if (itemCode != get(data, 'item_code')) {
                            keyInvalidator([swrKey, ITEM_MASTER_TAGS.ITEM_MASTER_LIST])
                            navigate(`/app/item-master/${itemCode}`, { replace: true })
                            return "The item was successfully updated";
                        }
                    }

                    keyInvalidator([swrKey, ITEM_MASTER_TAGS.ITEM_MASTER_LIST])
                    return "The item was successfully updated";
                }
            });
        } else {
            toast.error("The document id cannot be found")
        }
    }

    const onDeleteDoc = () => {
        hideConfirmationDialog()
        toast.promise(deleteDoc("Item", id), {
            loading: "Deleting...",
            error: (error: Error) => {
                return frappeErrorHandlerV2(error)
            },
            success() {
                keyInvalidator([ITEM_MASTER_TAGS.ITEM_MASTER_LIST])
                navigate("/app/item-master")
                return "The item was successfully deleted";
            }
        });
    }

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({
            item_code: Yup.string()
                .required("Item Code is required")
                .matches(/^[^/]*$/, "Item Code should not contain '/'"),

            item_name: Yup.string()
                .required("Item Name is required")
                .matches(/^[^/]*$/, "Item Name should not contain '/'"),
            custom_sales_commission: Yup.number().positive("Sales Commission must be a positive number").min(0),
            item_group: Yup.string().required("Item Name is required"),
        }),
        onSubmit: values => showConfirmationDialog({
            onConfirm: () => onUpdateDoc(values),
            description: "Are you sure, You want to update this document?"
        })
    })
    const formik = formikX.formik;

    const { isChanged, setInitialObj } = useObjChange(formik.values)

    useEffect(() => {
        if (!_.isEmpty(data)) {
            const values = {
                item_code: data?.item_code,
                item_name: data?.item_name,
                description: data?.description,
                item_group: data?.item_group,
                disabled: data?.disabled,
                is_stock_item: data?.is_stock_item,
                custom_sales_commission: data?.custom_sales_commission ?? 0,
                is_fixed_asset: data?.is_fixed_asset,
                is_grouped_asset: data?.is_grouped_asset,
                asset_account: data?.asset_account,
                expense_account: data?.expense_account,
                custom_is_service_item: data?.custom_is_service_item

            }
            formik.setValues(values)
            setInitialObj(values)
        }
    }, [JSON.stringify(data)])

    const editableConfigs = {
        item_code: {
            formikX,
            name: "item_code",
            type: "input",
        } as EditableTupleCardLineTextProps,
        item_name: {
            formikX,
            name: "item_name",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        description: {
            formikX,
            name: "description",
            type: "textarea",
        } as EditableTupleCardLineTextProps,
        item_group: {
            formikX,
            name: "item_group",
            type: "dropdown",
            options: _.get(ItemGroup, 'message', [])
        } as EditableTupleCardLineDropdownProps,
        is_grouped_asset: {
            formikX,
            name: "is_grouped_asset",
            type: "dropdown",
            options: yesNoOptions
        } as EditableTupleCardLineDropdownProps,
        asset_account: {
            formikX,
            name: "asset_account",
            type: "searchable",
            method: ASSETS.GET_ACCOUNT_LIST,
            methodBody: {
            }
        } as EditableTupleCardLineSearchableSelectProps,
        expense_account: {
            formikX,
            name: "expense_account",
            type: "searchable",
            method: ITEM_MASTER.GET_ACCOUNTS_FOR_SERVICE_ITEMS,
            methodBody: {
            }
        } as EditableTupleCardLineSearchableSelectProps,
        disabled: {
            formikX,
            name: "disabled",
            type: "dropdown",
            options: trueFalseOptionList
        } as EditableTupleCardLineDropdownProps,
        custom_sales_commission: {
            formikX,
            name: "custom_sales_commission",
            type: "input",
            inputType: "number"
        } as EditableTupleCardLineTextProps,

        is_stock_item: {
            formikX,
            name: "is_stock_item",
            type: "dropdown",
            options: trueFalseOptionList
        } as EditableTupleCardLineDropdownProps,
    }

    const IsFixedAsset = get(formik, 'values.is_fixed_asset')
    const IsStockItem = get(formik, 'values.is_stock_item')

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: formik.submitForm,
            isDisabled: !isChanged,
            buttonVariant: "default"
        },
        {
            text: "Delete",
            onClick: () => showConfirmationDialog({
                onConfirm: () => onDeleteDoc(),
                description: "Are you sure, You want to delete this document?"
            }),
            buttonVariant: "destructive"
        },
        // {
        //     text: "Print",
        //     onClick: () => {
        //     }
        // }
    ]

    return (
        <>
            <PageHeader formik={formik} enableBackButton isLoading={loadingState} title={formik.values.item_name ?? ""} subtitle="Item Master"
                actions={pageActions} />

            <Tabs {...tabProps}>
                <Panel>
                    <TabsList>
                        <TabsTrigger value="general">
                            General Information
                        </TabsTrigger>
                        <TabsTrigger value="pricing">
                            Pricing
                        </TabsTrigger>
                        <TabsTrigger value="accounting">
                            Accounting
                        </TabsTrigger>
                        {Boolean(IsStockItem) &&
                            <TabsTrigger value="reports">
                                Reports
                            </TabsTrigger>
                        }
                        <TabsTrigger value="tax">
                            Tax
                        </TabsTrigger>
                    </TabsList>
                </Panel>

                <TabsContent value="general" className="mt-3">
                    <StatCards />

                    <div className="grid grid-cols-2 gap-3 mt-3">
                        <TupleCard isLoading={loadingState} title="Item Information">
                            <TupleCardLine editableConfig={editableConfigs.item_code} title="Item Code" value={formik.values.item_code} />
                            <TupleCardLine title="Item Name" editableConfig={editableConfigs.item_name}
                                value={formik.values.item_name} />
                            <TupleCardLine title="Item Description" editableConfig={editableConfigs.description}
                                value={formik.values.description} />
                            <TupleCardLine title="Item Group" editableConfig={editableConfigs.item_group}
                                value={formik.values.item_group} />
                            <TupleCardLine type="badge" colorSchema={formik.values.disabled ? "red" : "green"}
                                title="Disabled" editableConfig={editableConfigs.disabled}
                                value={trueFalseTypoMapper[formik.values.disabled]} />
                            <TupleCardLine type="badge"
                                editableConfig={editableConfigs.is_stock_item}
                                colorSchema={trueFalseColorMapper[formik.values.is_stock_item]}
                                title="Stock Item"
                                value={trueFalseTypoMapper[formik.values.is_stock_item]}
                            />
                            {/* <TupleCardLine type="badge" colorSchema={trueFalseColorMapper[formik.values.is_fixed_asset]}
                                title="Fixed Asset"
                                value={trueFalseTypoMapper[formik.values.is_fixed_asset]} />
                            {IsFixedAsset ? <TupleCardLine type="badge" colorSchema={trueFalseColorMapper[formik.values.is_grouped_asset]}
                                title="Grouped Asset"
                                editableConfig={editableConfigs.is_grouped_asset}
                                value={trueFalseTypoMapper[formik.values.is_grouped_asset]} /> : <></>}
                            {
                                Boolean(IsFixedAsset) ? <TupleCardLine title="Asset Account" editableConfig={editableConfigs.asset_account}
                                    value={formik.values.asset_account} /> : <></>
                            }
                            <TupleCardLine type="badge" colorSchema={trueFalseColorMapper[formik.values.custom_is_service_item]}
                                title="Service Item"
                                value={trueFalseTypoMapper[formik.values.custom_is_service_item]} />
                            {
                                (!Boolean(IsFixedAsset) && !Boolean(IsStockItem)) ? <TupleCardLine title="Expense Account" editableConfig={editableConfigs.expense_account}
                                    value={formik.values.expense_account} /> : <></>
                            } */}
                            {/* <TupleCardLine
                                title="Sales Commission (Per Unit)"
                                editableConfig={editableConfigs.custom_sales_commission}
                                value={currencyFormatter(formik.values.custom_sales_commission)} /> */}
                        </TupleCard>
                        <div>
                            <TupleCard isLoading={loadingState} title="Document Information">
                                <TupleCardLine title="Created On" value={dateFormatter(data?.creation)} />
                                <TupleCardLine title="Modified On" value={dateFormatter(data?.modified)} />
                                <TupleCardLine title="Owner" value={data?.owner} />
                                <TupleCardLine title="Modified By" value={data?.modified_by} />
                            </TupleCard>

                            <TupleCard isLoading={loadingState} title="Tax Information">
                                <TupleCardLine title="Tax Name" value={stringIsEmpty(get(itemTaxData, 'title'))} />
                                <TupleCardLine title="Tax Type" value={stringIsEmpty(get(itemTaxData, 'tax_type'))} />
                                <TupleCardLine title="Tax Rate" value={get(itemTaxData, 'tax_rate') ? `${get(itemTaxData, 'tax_rate')} %` : 'N/A'} />
                            </TupleCard>
                        </div>

                    </div>

                    {Boolean(IsStockItem) && <Panel title="Stock Levels">
                        <StockLevelsDataTable id={id} />
                    </Panel>}

                    {
                        get(formik.values, 'is_stock_item') ?
                            <div className="mt-3">
                                <ReOrderLevelTable />
                            </div> : <></>
                    }

                </TabsContent>
                <TabsContent value="pricing" className="mt-3">
                    <Panel>
                        <ItemPricesListTable id={id} />
                    </Panel>
                </TabsContent>
                <TabsContent value="accounting" className="mt-3">
                    <ItemGlAccountDetermincationsTable id={id} />
                </TabsContent>

                {
                    Boolean(IsStockItem) &&
                    <TabsContent value="reports" className="mt-3">
                        <Panel title="Item Stock Ledger" topPadding>
                            <ItemStockLedger id={id} />
                        </Panel>
                    </TabsContent>
                }

                <TabsContent value="tax" className="mt-3">
                    <ItemTaxTable id={id} />
                </TabsContent>
            </Tabs>
        </>
    )
}

const trueFalseOptionList = [
    { label: "Yes", value: 1 },
    { label: "No", value: 0 }
]

const trueFalseTypoMapper: any = {
    0: "No",
    1: "Yes"
}

const trueFalseColorMapper: any = {
    0: "red",
    1: "green"
}

export default ViewItemMasterPage