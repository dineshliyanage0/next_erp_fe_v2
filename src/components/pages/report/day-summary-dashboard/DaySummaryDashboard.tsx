import FormInput from '@/components/common/form-components/FormInput'
import PageHeader from '@/components/common/page-header/PageHeader'
import { useFormik } from 'formik'
import moment from 'moment'
import ShiftSummary from './components/ShiftSummary'
import InvoicesSummary from './components/InvoicesSummary'
import PurchasesSummary from './components/PurchasesSummary'
import StockEntrySummary from './components/StockEntrySummary'
import PaymentEntrySummary from './components/PaymentEntrySummary'
import ServicesInvoicesSummary from './components/ServiceInVoicesSummary'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { COMPANY_TAGS } from '@/consts/tag.consts'
import { COMPANY, REPORTS } from '@/consts/methods.consts'
import { get } from 'lodash'
import { COMPANY_SCOPE } from '@/utils/utils'
import { useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useLocalStorage } from '@uidotdev/usehooks'
import { toast } from 'sonner'
import axios from 'axios'

const DaySummaryDashboard = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedDate: string | null = searchParams.get('date');
    const [storeValue] = useLocalStorage('organization_details', '')
    const url = get(storeValue, 'url', '')
    const [isPrinting, setIsPrinting] = useState<boolean>(false)

    const { data: companySettings } = useFrappeGetCall(COMPANY.GET_SETTINGS, {}, COMPANY_TAGS.GET_SETTINGS)

    const isFSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.FSMS
    const isSSMS = get(companySettings, "message.company_scope") == COMPANY_SCOPE.SSMS

    const hasSetInitially = useRef(false);

    const formik = useFormik({
        initialValues: {
            date: moment().format('YYYY-MM-DD'),
        },
        onSubmit: (_values) => {
        }
    })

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

    const printDayFinalReport = () => {
        setIsPrinting(true)
        toast.promise(axios.post(`${url}/api/method/${REPORTS.PRINT_DAY_SUMMARY_REPORT}`, { date: formik.values?.date }, {
            responseType: "blob",
            withCredentials: true
        }), {
            loading: "Generating...",
            error: (_error: Error) => {
                console.log(_error)
                return "An error occurred";
            },
            success(res: any) {
                const blobURL = URL.createObjectURL(res.data);

                const iframe: any = document.createElement('iframe');
                document.body.appendChild(iframe);

                iframe.style.display = 'none';
                iframe.src = blobURL;

                iframe.onload = () => {
                    setTimeout(() => {
                        iframe.focus();
                        iframe.contentWindow.print();

                    }, 1);
                }
                return "Completed";
            },
            finally() {
                setIsPrinting(false)
            }
        });
    }

    return (
        <>
            <PageHeader
                title={"Day Summary Dashboard"}
                subtitle={"Review all key activities and totals for the selected day."}
                enableBackButton
                actionRenderer={
                    <div className=' flex flex-row gap-3 justify-end items-end'>
                        <div className="bg-white mt-2 rounded-md">
                            <FormInput type="date" formik={formik} name="date" />
                        </div>
                        <div className=' '>
                            <Button className='py-[17px]' size={'sm'} disabled={isPrinting} variant={"default"} onClick={printDayFinalReport}>
                                Print Day Final Report
                            </Button>
                        </div>
                    </div>
                }
            />
            <div className='flex flex-col gap-3'>
                {
                    isFSMS && <ShiftSummary date={formik.values?.date} />
                }
                {
                    isFSMS && <InvoicesSummary date={formik.values?.date} />
                }

                {
                    isSSMS && <ServicesInvoicesSummary date={formik.values?.date} />
                }

                <PurchasesSummary date={formik.values?.date} />
                <StockEntrySummary date={formik.values?.date} />
                <PaymentEntrySummary date={formik.values?.date} />
            </div>

        </>
    )
}

export default DaySummaryDashboard