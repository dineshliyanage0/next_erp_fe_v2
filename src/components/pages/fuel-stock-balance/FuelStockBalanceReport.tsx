import FormInput from '@/components/common/form-components/FormInput'
import PageHeader from '@/components/common/page-header/PageHeader'
import { useFormik } from 'formik'
import moment from 'moment'
import { useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { keyInvalidator, useFrappeGetCall, useFrappePostCall, useFrappeUpdateDoc } from 'frappe-react-hooks'
import { REPORT_TAGS } from '@/consts/tag.consts'
import { REPORTS } from '@/consts/methods.consts'
import { get, isEmpty, cloneDeep } from 'lodash'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Panel } from '@/components/common/panel/Panel'
import FuelStockBalanceCard from './components/FuelStockBalanceCard'
import useDisclosure from '@/components/hooks/useDisclosure'
import PrintReportDialog from './components/PrintReportDialog'
import { useSwrKey } from '@/components/hooks/useSwrKey'
import { Input } from '@/components/ui/input'
import { htmlSanitizer } from '@/components/libs/libs'
import { toast } from 'sonner'
import useIsLoading from '@/components/hooks/useIsLoading'
import { useObjChange } from '@/components/hooks/useObjChange'
import { docStatusColorSchema, docStatusMapper } from '@/consts/schema.consts'
import { useConfirmationDialog } from '@/components/hooks/useConfirmationDialog'

const FuelStockBalanceReport = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedDate: string | null = searchParams.get('date');
    const [activeTab, setActiveTab] = useState("");
    const [reportFormData, setReportFormData] = useState<any[]>([]);
    const hasSetInitially = useRef(false);
    const { showConfirmationDialog } = useConfirmationDialog();
    const disclosure = useDisclosure()

    const swrKey = useSwrKey(REPORT_TAGS.FUEL_STOCK_BALANCE_REPORT, selectedDate)

    const { data: _data, isLoading, isValidating }: any = useFrappeGetCall(REPORTS.GET_FUEL_STOCK_BALANCE_INFO,
        { date: selectedDate }, swrKey);

    const { call, loading } = useFrappePostCall(REPORTS.CREATE_FUEL_STOCK_BALANCE_REPORT)
    const { updateDoc, loading: isUpdateLoading } = useFrappeUpdateDoc()

    const reportData = get(_data, "message.results", [])
    const isReportExist = get(_data, "message.report_exists", false)
    const isDisabled = !(get(_data, "message.docstatus", 0) === 0)

    const loadingState = useIsLoading(isLoading, isValidating, loading, isUpdateLoading)

    const recalculateWarehouse = (warehouse: any, sellingPrice: number) => {
        const updatedPumps = warehouse.pumps?.map((pump: any) => {
            const inValRaw = pump.in;
            const outValRaw = pump.out;
            const inVal = parseFloat(inValRaw);
            const outVal = parseFloat(outValRaw);
    
            const hasValidIn = inValRaw !== "" && !isNaN(inVal);
            const hasValidOut = outValRaw !== "" && !isNaN(outVal);
    
            let difference = 0;
    
            if (hasValidIn && hasValidOut) {
                difference = outVal - inVal;
            } else {
                difference = 0;
            }
    
            return {
                ...pump,
                in: inValRaw,
                out: outValRaw,
                difference,
            };
        }) || [];
    
        const stockInHand = parseFloat(warehouse.stock_in_hand) || 0;
    
        const totalInboundRaw = warehouse.total_inbound;
        const totalInbound = parseFloat(totalInboundRaw);
        const hasValidTotalInbound = totalInboundRaw !== "" && !isNaN(totalInbound);
    
        const totalOutbound = updatedPumps.reduce((sum: number, pump: any) => sum + (pump.difference || 0), 0);
        const hasValidTotalOutbound = !isNaN(totalOutbound) && updatedPumps.length > 0;
    
        const calculatedBookReading =
            hasValidTotalInbound && hasValidTotalOutbound
                ? stockInHand + totalInbound - totalOutbound
                : "";
    
        const dipReading = parseFloat(warehouse.dip_reading);
        const hasValidDipReading = warehouse.dip_reading !== "" && !isNaN(dipReading);
    
        const dipReadingDifference =
            hasValidDipReading && calculatedBookReading !== ""
                ? calculatedBookReading - dipReading
                : "";
    
        const totalSales = sellingPrice * totalOutbound;
    
        return {
            ...warehouse,
            dip_reading: dipReading,
            pumps: updatedPumps,
            total_outbound: totalOutbound,
            calculated_book_reading: calculatedBookReading,
            dip_reading_difference: dipReadingDifference,
            total_sales: totalSales
        };
    };

    const calculateItemTotals = (item: any) => {
        const sellingPrice = parseFloat(item.selling_price) || 0;
    
        let totalInbound = 0;
        let totalOutbound = 0;
        let totalBookReading = 0;
        let totalDipReading = 0;
        let hasDipReading = false;
    
        item.warehouses?.forEach((wh: any) => {
            const warehouseInbound = parseFloat(wh.total_inbound) || 0;
            const warehouseOutbound = wh.total_outbound || 0;
            const bookReading = wh.calculated_book_reading || 0;
    
            const dipReadingRaw = wh.dip_reading;
            const dipReading = parseFloat(dipReadingRaw);
    
            if (dipReadingRaw !== "" && !isNaN(dipReading)) {
                hasDipReading = true;
                totalDipReading += dipReading;
            }
    
            totalInbound += warehouseInbound;
            totalOutbound += warehouseOutbound;
            totalBookReading += bookReading;
        });
    
        const totalDipDiff = hasDipReading
            ? totalBookReading - totalDipReading
            : ""; 
    
        const totalSales = sellingPrice * totalOutbound;
    
        return {
            ...item,
            item_total_inbound: totalInbound,
            item_total_outbound: totalOutbound,
            item_total_book_reading: totalBookReading,
            item_total_dip_reading: totalDipReading,
            item_total_dip_diff: totalDipDiff,
            item_total_sales: totalSales
        };
    };

    const recalculateAllData = (data: any[]) => {
        return data.map((item: any) => {
            const updatedItem = {
                ...item,
                warehouses: item.warehouses?.map((warehouse: any) => 
                    recalculateWarehouse(warehouse, parseFloat(item.selling_price) || 0)
                ) || []
            };
            
            return calculateItemTotals(updatedItem);
        });
    };

    const handleGenerateReport = () => {
        const calculatedData = recalculateAllData(reportFormData);
        
        toast.promise(call({
            reportFormData: calculatedData, 
            date: selectedDate
        }), {
            loading: 'Saving...',
            error: (error: any) => {
                const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                return htmlSanitizer(err_msg?.message || "An error occurred");
            },
            success(res: any) {
                keyInvalidator([swrKey as any])
                return "The Fuel Stock Balance document has been saved successfully..";
            },
            finally() {
                return
            },
        });
    }

    const onUpdateDoc = () => {
        showConfirmationDialog({
            title: "Fuel Stock Balance",
            description: "Are you sure you want to submit this document?",
            onConfirm: () => {
                toast.promise(updateDoc("Fuel Stock Balance Report", get(_data, "message.name", ""), { docstatus: 1 }), {
                    loading: "Updating...",
                    error: (error: any) => {
                        const err_msg = error._server_messages ? JSON.parse(JSON.parse(error._server_messages)) : null
                        return htmlSanitizer(err_msg?.message || "An error occurred");
                    },
                    success() {
                        keyInvalidator([swrKey as any])
                        return "The document has been submitted successfully";
                    }
                });
            }
        })
    }

    const { isChanged, setInitialObj } = useObjChange(reportFormData);

    useEffect(() => {
        if (!isEmpty(reportData)) {
            const calculatedData = recalculateAllData(cloneDeep(reportData));
            setReportFormData(calculatedData);
            setInitialObj(cloneDeep(calculatedData));
        }
    }, [reportData]);

    const onChangeField = (
        warehouseIndex: number,
        pumpIndex: number,
        field: "in" | "out",
        value: string | number
    ) => {
        const updated = cloneDeep(reportFormData);
        const itemIndex = updated.findIndex((itm: any) => itm.item_code === activeTab);

        if (itemIndex !== -1 && updated[itemIndex]?.warehouses?.[warehouseIndex]?.pumps?.[pumpIndex]) {
            updated[itemIndex].warehouses[warehouseIndex].pumps[pumpIndex][field] = value;
            
            const sellingPrice = parseFloat(updated[itemIndex].selling_price) || 0;
            updated[itemIndex].warehouses[warehouseIndex] = recalculateWarehouse(
                updated[itemIndex].warehouses[warehouseIndex], 
                sellingPrice
            );
            
            updated[itemIndex] = calculateItemTotals(updated[itemIndex]);
            
            setReportFormData(updated);
        }
    };

    const onDipReadingChange = (itemCode: string, warehouseIndex: number, value: string | number) => {
        const updated = cloneDeep(reportFormData);
        const itemIndex = updated.findIndex((itm: any) => itm.item_code === itemCode);

        if (itemIndex !== -1 && updated[itemIndex]?.warehouses?.[warehouseIndex]) {
            updated[itemIndex].warehouses[warehouseIndex].dip_reading = value;
            
            const sellingPrice = parseFloat(updated[itemIndex].selling_price) || 0;
            updated[itemIndex].warehouses[warehouseIndex] = recalculateWarehouse(
                updated[itemIndex].warehouses[warehouseIndex], 
                sellingPrice
            );
            
            updated[itemIndex] = calculateItemTotals(updated[itemIndex]);
            
            setReportFormData(updated);
        }
    };

    const onTotalInboundChange = (itemCode: string, warehouseIndex: number, value: string | number) => {
        const updated = cloneDeep(reportFormData);
        const itemIndex = updated.findIndex((itm: any) => itm.item_code === itemCode);

        if (itemIndex !== -1 && updated[itemIndex]?.warehouses?.[warehouseIndex]) {
            updated[itemIndex].warehouses[warehouseIndex].total_inbound = parseFloat(value as string) || 0;
            const sellingPrice = parseFloat(updated[itemIndex].selling_price) || 0;
            updated[itemIndex].warehouses[warehouseIndex] = recalculateWarehouse(
                updated[itemIndex].warehouses[warehouseIndex], 
                sellingPrice
            );
            
            updated[itemIndex] = calculateItemTotals(updated[itemIndex]);
            
            setReportFormData(updated);
        }
    };

    const formik = useFormik({
        initialValues: {
            date: moment().format('YYYY-MM-DD'),
        },
        onSubmit: (_values) => {
        }
    });

    useEffect(() => {
        if (reportData?.length > 0 && !activeTab) {
            setActiveTab(reportData[0].item_code);
        }
    }, [reportData]);

    useEffect(() => {
        if (selectedDate && !hasSetInitially.current) {
            formik.setFieldValue('date', selectedDate);
            hasSetInitially.current = true;
        }
    }, [selectedDate]);

    useEffect(() => {
        if (!selectedDate) {
            const today = moment().format('YYYY-MM-DD');
            setSearchParams(prev => {
                prev.set('date', today);
                return prev;
            }, { replace: true });
        }
    }, []);

    useEffect(() => {
        if (!hasSetInitially.current) return;
        const formikDate = formik.values.date;
        if (formikDate && selectedDate !== formikDate) {
            setSearchParams(prev => {
                prev.set('date', formikDate);
                return prev;
            }, { replace: true });
        }
    }, [formik.values.date]);

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    return (
        <>
            <PrintReportDialog
                disclosure={disclosure}
                reportData={reportFormData}
                date={selectedDate}
            />
            <PageHeader
                isLoading={loadingState}
                status={docStatusMapper[get(_data, "message.docstatus", "")]}
                statusColorSchema={docStatusColorSchema[get(_data, "message.docstatus", "")]}
                title={"Fuel Stock Balance"}
                subtitle={"Analyze fuel stock balances for the selected date."}
                enableBackButton
                actionRenderer={
                    <div className='flex gap-3 mt-2 justify-center items-center'>
                        <div className="bg-white rounded-md">
                            <FormInput type="date" formik={formik} name="date" />
                        </div>
                        {isReportExist ?
                            <Button
                                disabled={loadingState}
                                onClick={disclosure.onOpen}
                                size={'sm'}>
                                Print
                            </Button>
                            : <></>}

                        {isChanged && (get(_data, "message.docstatus", 0) === 0) ?
                            <Button
                                disabled={loadingState}
                                onClick={handleGenerateReport}
                                size={'sm'}>
                                Save
                            </Button>
                            : <></>
                        }
                        {!isChanged && !(get(_data, "message.docstatus", 0) === 1) ?
                            <Button
                                disabled={loadingState}
                                onClick={onUpdateDoc}
                                size={'sm'}>
                                Submit
                            </Button>
                            : <></>
                        }
                    </div>
                }
            />

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <Panel>
                    <TabsList>
                        {reportFormData?.map((item: any) => (
                            <TabsTrigger key={item.item_code} value={item.item_code}>
                                {item.item_name}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Panel>

                {reportFormData && reportFormData.map((item: any) => (
                    item?.item_code && (
                        <TabsContent key={item.item_code} value={item.item_code} className="mt-3">
                            <div className='grid grid-cols-2 gap-3 mb-3'>
                                {item.warehouses?.map((warehouse: any, warehouseIndex: number) => (
                                    <FuelStockBalanceCard
                                        warehouse={warehouse}
                                        key={warehouse.warehouse}
                                        sellingPrice={item?.selling_price}
                                        warehouseIndex={warehouseIndex}
                                        onChangeField={onChangeField}
                                        onTotalInboundChange={(index, value) =>
                                            onTotalInboundChange(item.item_code, index, value)
                                        }
                                        onDipReadingChange={(index, value) =>
                                            onDipReadingChange(item.item_code, index, value)
                                        }
                                        isDisabled={isDisabled}
                                        loadingState={loadingState}
                                    />
                                ))}
                            </div>
                            <Panel title={`Total for ${item?.item_name}`} classNames="flex flex-col gap-3">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-semibold">Total Inbound</span>
                                    <Input
                                        disabled
                                        className="w-44 !font-black disabled:!opacity-70"
                                        type="number"
                                        value={(item.item_total_inbound || 0).toFixed(2)}
                                    />
                                </div>

                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-semibold">Total Outbound</span>
                                    <Input
                                        disabled
                                        className="w-44 !font-black disabled:!opacity-70"
                                        type="number"
                                        value={(item.item_total_outbound || 0).toFixed(2)}
                                    />
                                </div>

                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-semibold">Total Calculated Book Reading</span>
                                    <Input
                                        disabled
                                        className="w-44 !font-black disabled:!opacity-70"
                                        type="number"
                                        value={(item.item_total_book_reading || 0).toFixed(2)}
                                    />
                                </div>

                                <div className="flex justify-between items-center text-sm mt-2">
                                    <span className="font-semibold">Total Dip Reading</span>
                                    <Input
                                        disabled
                                        className="w-44 !font-black disabled:!opacity-70"
                                        type="number"
                                        value={(item.item_total_dip_reading || 0).toFixed(2)}
                                    />
                                </div>

                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-semibold">Total Dip Reading Difference</span>
                                    <Input
                                        disabled
                                        className="w-44 !font-black disabled:!opacity-70"
                                        type="number"
                                        value={
                                            typeof item.item_total_dip_diff === "number"
                                                ? item.item_total_dip_diff.toFixed(2)
                                                : ""
                                        }
                                    />
                                </div>

                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-semibold">Total Sales in Value</span>
                                    <Input
                                        disabled
                                        className="w-44 !font-black disabled:!opacity-70"
                                        type="text"
                                        value={moneyFormatter(item.item_total_sales || 0)}
                                    />
                                </div>
                            </Panel>
                        </TabsContent>
                    )
                ))}
            </Tabs>
        </>
    )
}

export default FuelStockBalanceReport