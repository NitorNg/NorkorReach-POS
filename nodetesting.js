// file for testing logic 

const orderList = [
    { order_id: "459df269-15f6-43dd-b142-59b3153cc05c", created_at: "2026-12-14T08:38:18.892097+00:00", total: 6000 },
    { order_id: "d33263cd-037b-446c-a5a8-fc56fe17c2e7", created_at: "2026-12-13T07:59:27.179967+00:00", total: 52000 },
    { order_id: "c5c88556-c709-4600-95bf-74bcd2520c3d", created_at: "2026-12-13T07:58:59.926172+00:00", total: 36000 },
    { order_id: "cf6abc59-6955-4830-ba33-475db64f6233", created_at: "2026-12-13T07:58:45.614861+00:00", total: 18000 },
    { order_id: "a1ddf6a4-ad0c-4b73-a381-e5e0a7aca9ca", created_at: "2026-12-13T07:58:36.150981+00:00", total: 36000 },
    { order_id: "b5fed628-c8fa-4730-877b-535952cbfbeb", created_at: "2026-12-13T07:58:27.671875+00:00", total: 6000 },
    { order_id: "97042006-a084-49a3-a45a-0a13d52aa6b9", created_at: "2026-12-13T07:58:24.049446+00:00", total: 6000 },
    { order_id: "e8713d49-bc91-4813-a3d4-8e484d2a3064", created_at: "2026-12-13T07:43:48.771337+00:00", total: 6000 },
    { order_id: "863ce0c1-4e66-4ada-ba37-0cb9c6a65375", created_at: "2026-12-09T18:36:22.170649+00:00", total: 24000 },
    { order_id: "15e16ae3-5bd9-4bc2-b303-797ca4c8c16c", created_at: "2026-12-09T18:35:52.473774+00:00", total: 6000 },
    { order_id: "66901a6d-bf96-4158-8d94-144a06465d25", created_at: "2026-12-09T18:35:48.99456+00:00", total: 24000 },
    { order_id: "321b63b2-f51d-4500-a36c-94a2798c593a", created_at: "2026-12-09T18:35:42.618834+00:00", total: 6000 },
    { order_id: "0211e560-385e-43e6-9041-ed74ceda6985", created_at: "2026-12-09T18:35:38.890322+00:00", total: 6000 },
    { order_id: "dc0fc7d8-8462-4110-91bf-5ddcfa65bf30", created_at: "2026-12-09T18:35:35.443897+00:00", total: 6000 },
    { order_id: "940631ba-021f-4bc9-936c-3a545e1a3be5", created_at: "2026-12-09T18:35:31.263176+00:00", total: 6000 },
    { order_id: "385dbf3c-4b03-4c94-8c80-98fe2180ded3", created_at: "2026-12-09T18:35:27.059064+00:00", total: 6000 },
    { order_id: "6c1176c1-6460-4727-bf1c-245938e17f8e", created_at: "2026-12-09T18:35:23.326382+00:00", total: 6000 },
    { order_id: "2510dfa2-0f52-4123-b340-e848f56b9e0a", created_at: "2026-12-09T18:35:19.760241+00:00", total: 6000 },
    { order_id: "8cd99524-2529-486a-b408-a3af0da8275b", created_at: "2026-12-09T18:35:15.822452+00:00", total: 6000 },
    { order_id: "1a6cb38c-f54b-4658-a28e-93b04a97d835", created_at: "2026-12-09T07:57:42.635481+00:00", total: 6000 },
  ];


function formatDate(timestamp) { 
    return new Date(timestamp).toLocaleDateString("en-US", {
        timezone : "Asia/Phnom_Penh",
        dateStyle: "short",
    })
} 