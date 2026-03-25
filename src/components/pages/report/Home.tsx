import PageHeader from "@/components/common/page-header/PageHeader"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Link } from "react-router-dom"
import { useNavigate } from "react-router-dom";

const ReportHomePage = () => {
    const navigate = useNavigate()
    return (
        <>
            <PageHeader enableBackButton title={'Reports'} subtitle="FMS" />

            <div className="grid grid-cols-4 gap-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Accounting Reports</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <Link to={'/app/report/accounting/9b'} >
                            <div className=" flex items-center  rounded-md border p-2">
                                Daily Money and Trade Report (form 9b)
                            </div>
                        </Link>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer">
                            Daily Money and Trade Report (form 9b)
                        </div>
                        <Link to={'/app/report/accounting/21'} >
                            <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer">
                                Remaining Inventory Report (form 21)
                            </div>
                        </Link>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer">
                            Daily Sales Invoice Summary (form 20)
                        </div>
                        <Link to={'/app/report/accounting/15'} > <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer">
                            Minor Certificate (Form 15)
                        </div>
                        </Link>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer">
                            Stock Inventory For The Day (form 22)
                        </div>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer" onClick={() => {
                            navigate("/app/stock-report")
                        }}>
                            Stock Report
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Stock Reports</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer" onClick={() => {
                            navigate("/app/stock-ledger")
                        }}>
                            Stock Ledger
                        </div>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer" onClick={() => {
                            navigate("/app/stock-balance")
                        }}>
                            Stock Balance
                        </div>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer" onClick={() => {
                            navigate("/app/stock-summary")
                        }}>
                            Stock Summary
                        </div>
                        <div className=" flex items-center  rounded-md border p-2 hover:cursor-pointer" onClick={() => {
                            navigate("/app/stock-ledger-entry")
                        }}>
                            Warehouse Wise Item Balance Age and Value
                        </div>
                    </CardContent>
                </Card>
            </div>

        </>
    )
}

export default ReportHomePage