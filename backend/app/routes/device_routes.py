from flask import Blueprint,request, jsonify
from app.models import Device, OEM,db

device_bp=Blueprint('devices', __name__)

@device_bp.route('/',methods=['GET'])
def get_all_devices():
    try:
        devices=Device.query.all()
        return jsonify([device.to_dict() for device in devices]),200
    except Exception as e:
        return jsonify({'error':str(e)}),500

@device_bp.route('/',methods=['POST'])
def create_device():

    try:
        data=request.get_json()
        name=data.get('name')
        device_type=data.get('deviceType')
        oem_id= data.get('oemId')
        description=data.get('description','')
        
        if not name or not device_type or not oem_id:
            return jsonify({'error':'Name, device type, and OEM ID are required'}),400
        
        #checking if oen exists
        oem = OEM.query.get(oem_id)

        if not oem:
            return jsonify({'error':'OEM not found'}),404
        
        #creation of new device
        new_device=Device(
             name=name,
             device_type=device_type,
             oem_id=oem_id,
             description=description
         )

        db.session.add(new_device)
        db.session.commit()

        return jsonify(new_device.to_dict()),201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}),500

@device_bp.route('/<int:device_id>',methods=['GET'])
def get_device(device_id):

    try:
            device= Device.query.get_or_404(device_id)
            return jsonify(device.to_dict()),200
    except Exception as e:
        return jsonify({'error':str(e)}), 500


@device_bp.route('/<int:device_id>', methods = ['PUT'])
def update_device(device_id):
    try:
        device=Device.query.get_or_404(device_id)
        data=request.get_json()
        
        if 'name' in data:
            device.name=data['name']
        if 'deviceType' in data:
            device.device_type=data['deviceType']
        if 'oemId' in data :
            device.oem_id=data['oemId']

        if 'description' in data:
            device.description= data[ 'description']
        
        db.session.commit()
        return jsonify(device.to_dict()),200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}),500

@device_bp.route('/<int:device_id>',methods=['DELETE'])
def delete_device(device_id):
    try:
        device = Device.query.get_or_404(device_id)
        
        # Check if there are any test runs using this Device
        from app.models import TestRun
        test_runs_count = TestRun.query.filter_by(device_id=device_id).count()
        
        if test_runs_count > 0:
            return jsonify({
                'error': f'Cannot delete Device "{device.name}" because it is referenced by {test_runs_count} test run(s). Please delete the associated test runs first.'
            }), 400
        
        db.session.delete(device)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Device deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500