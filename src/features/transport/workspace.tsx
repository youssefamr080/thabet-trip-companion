import {createContext,useContext,useState,type ReactNode} from 'react';
import {useRouter} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {toast} from 'sonner';
import {companies as demoCompanies,bookings as demoBookings,decideBooking,type Company,type Booking} from './model';
import {saveCompany,decide,deleteCompany as deleteCompanyFn} from './server.functions';
import {demoVehicles,type Vehicle} from './fleet-model';
import type {Trip} from './trips-model';
import type {CompanyContactMethod} from './company-contact';
export type LiveBooking=Booking & {dbId?:string;tripId?:string;passenger?:string;ticketCode?:string};
type State={vehicles:Vehicle[];companies:Company[];bookings:LiveBooking[];admin:boolean;trips?:Trip[]};
type CompanySaveOptions={contactMethod?:CompanyContactMethod;password?:string};
export type CompanyDeleteResult={archived:boolean;deleted:boolean};
type Workspace=State & {demo:boolean;updateCompany:(c:Company,options?:CompanySaveOptions)=>Promise<void>;deleteCompany:(c:Company)=>Promise<CompanyDeleteResult>;decideRequest:(id:string,accept:boolean)=>Promise<void>;addBooking:(b:Booking)=>void};
const WorkspaceContext=createContext<Workspace|null>(null);
export function WorkspaceProvider({children,initial}:{children:ReactNode;initial?:State}){
 const [local,setLocal]=useState<State>({vehicles:demoVehicles,companies:demoCompanies,bookings:demoBookings,admin:true});
 const state=initial??local;const router=useRouter();const queryClient=useQueryClient();const save=useServerFn(saveCompany);const decideFn=useServerFn(decide);
 const updateCompany=async(c:Company,options:CompanySaveOptions={})=>{if(initial){const {id,...fields}=c;await save({data:{...fields,...options,...(id.startsWith('new')?{}:{id}),origin:window.location.origin}});await queryClient.invalidateQueries({queryKey:['transport-workspace']});await router.invalidate();}else{setLocal(s=>({...s,companies:s.companies.some(x=>x.id===c.id)?s.companies.map(x=>x.id===c.id?c:x):[c,...s.companies]}));}toast.success(initial?'تم حفظ الشركة':'تم حفظ الشركة في التجربة');};
 const removeCompany=async(c:Company):Promise<CompanyDeleteResult>=>{if(initial){const result=await deleteCompanyFn({data:{id:c.id}});await queryClient.invalidateQueries({queryKey:['transport-workspace']});await router.invalidate();toast.success(result.archived?'تم أرشفة الشركة وإيقاف حسابها لوجود حجوزات':'تم حذف الشركة نهائياً');return result;}setLocal(s=>({...s,companies:s.companies.filter(x=>x.id!==c.id)}));toast.success('تم حذف الشركة من التجربة');return {archived:false,deleted:true};};
 const decideRequest=async(id:string,accept:boolean)=>{try{const b=state.bookings.find(x=>x.id===id);const c=state.companies.find(x=>x.id===b?.companyId);if(!b||!c)return;if(initial){if(!b.dbId)return;await decideFn({data:{id:b.dbId,accept}});await queryClient.invalidateQueries({queryKey:['transport-workspace']});await router.invalidate();}else{const next=decideBooking(b,accept?'confirmed':'rejected',c,state.bookings);setLocal(s=>({...s,bookings:s.bookings.map(x=>x.id===id?next:x)}));}toast.success(accept?'تم قبول الحجز المؤجل دون تسجيل دفعة':'تم رفض طلب الحجز');}catch(e){toast.error(e instanceof Error?e.message:'تعذر تنفيذ العملية');}};
 return <WorkspaceContext.Provider value={{...state,demo:!initial,updateCompany,deleteCompany:removeCompany,decideRequest,addBooking:b=>{if(initial){toast.error('إضافة الحجوزات الفعلية لم تُفعّل بعد');return;}setLocal(s=>({...s,bookings:[b,...s.bookings]}));toast.success('تم إرسال طلب الحجز التجريبي للمراجعة');}}}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace(){const ctx=useContext(WorkspaceContext);if(!ctx)throw new Error('Workspace missing');return ctx;}
