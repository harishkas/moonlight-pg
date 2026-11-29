import requests

BASE = 'http://127.0.0.1:8000'

# 1. Master login
s_master = requests.Session()
r_m = s_master.post(f'{BASE}/api/auth/login', json={'username': 'master', 'password': 'MoonLightMaster2026!'})
assert r_m.status_code == 200, f'Master login failed: {r_m.text}'
print('1. Master login: PASS')

# 2. Check 0 rooms and 0 tenants
r_rooms = s_master.get(f'{BASE}/api/rooms')
assert len(r_rooms.json()) == 0, f'Expected 0 rooms, got {len(r_rooms.json())}'
r_tenants = s_master.get(f'{BASE}/api/tenants')
assert len(r_tenants.json()) == 0, f'Expected 0 tenants, got {len(r_tenants.json())}'
print(f'2. Initial inventory check: 0 rooms, 0 tenants: PASS')

# 3. Admin login and attempt write
s_admin = requests.Session()
r_a = s_admin.post(f'{BASE}/api/auth/login', json={'username': 'admin', 'password': 'MoonLightAdmin2026!'})
assert r_a.status_code == 200

# Admin attempts to add a room
r_admin_room = s_admin.post(f'{BASE}/api/rooms', json={'room_number': '999', 'floor': 1, 'room_type': 'Sharing', 'capacity': 2, 'monthly_rent': 6000.0})
assert r_admin_room.status_code == 403, f'Admin should get 403 on add room, got {r_admin_room.status_code}'
print(f'3. Admin blocked from adding room (403): PASS ({r_admin_room.json().get("detail")})')

# Admin attempts to add a tenant
r_admin_tenant = s_admin.post(f'{BASE}/api/tenants', json={'full_name': 'Test Tenant', 'mobile': '9876543210', 'gender': 'Male', 'joining_date': '2026-11-29'})
assert r_admin_tenant.status_code == 403, f'Admin should get 403 on add tenant, got {r_admin_tenant.status_code}'
print(f'4. Admin blocked from adding tenant (403): PASS ({r_admin_tenant.json().get("detail")})')

# 4. Master creates room
r_add_room = s_master.post(f'{BASE}/api/rooms', json={'room_number': '101', 'floor': 1, 'room_type': '2-Sharing', 'capacity': 2, 'monthly_rent': 6500.0, 'has_ac': True})
assert r_add_room.status_code in [200, 201], f'Master failed to add room: {r_add_room.text}'
room_data = r_add_room.json()
room_id = room_data['id']
print(f'5. Master added Room #{room_data["room_number"]} (ID={room_id}): PASS')

# 5. Master creates tenant
r_add_tenant = s_master.post(f'{BASE}/api/tenants', json={'full_name': 'Ramesh Kumar', 'mobile': '9876543210', 'gender': 'Male', 'joining_date': '2026-11-29', 'status': 'Active'})
assert r_add_tenant.status_code in [200, 201], f'Master failed to add tenant: {r_add_tenant.text}'
tenant_data = r_add_tenant.json()
tenant_id = tenant_data['id']
print(f'6. Master added Tenant {tenant_data["full_name"]} (ID={tenant_id}): PASS')

# 6. Verify they display in GET
r_verify_rooms = s_master.get(f'{BASE}/api/rooms')
assert len(r_verify_rooms.json()) == 1
r_verify_tenants = s_master.get(f'{BASE}/api/tenants')
assert len(r_verify_tenants.json()) == 1
print('7. Verification of added room and tenant displaying in API: PASS')

# 7. Master cleans up test records to leave clean zero baseline
s_master.delete(f'{BASE}/api/tenants/{tenant_id}')
s_master.delete(f'{BASE}/api/rooms/{room_id}')

r_clean_rooms = s_master.get(f'{BASE}/api/rooms')
r_clean_tenants = s_master.get(f'{BASE}/api/tenants')
assert len(r_clean_rooms.json()) == 0
assert len(r_clean_tenants.json()) == 0
print(f'8. Reset back to clean 0 rooms and 0 tenants: PASS')

print('\n=== ALL MASTER-ONLY ACCESS CONTROL & ZERO INVENTORY CHECKS PASSED 100%! ===')
