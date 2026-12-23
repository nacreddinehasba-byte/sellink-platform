import { NextResponse } from "next/server";
export function GET(){ return NextResponse.json({ok:true,service:"sellink",mode:process.env.DATABASE_URL?"database":"local"}); }
