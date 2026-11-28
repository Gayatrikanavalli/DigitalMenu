from rest_framework import viewsets, status, permissions
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import action
from rest_framework.response import Response
from django.conf import settings
from django.core.files.base import ContentFile
import qrcode
import io
import os
from .models import RestaurantTable
from .serializers import RestaurantTableSerializer
from accounts.permissions import IsManagerOrReadOnly


def _get_frontend_url():
    """Return the public frontend URL used in table QR codes.
    Uses the FRONTEND_PUBLIC_URL environment variable (then the Django setting).
    If it is not configured, return None so callers can report a clear error
    instead of generating a QR code with localhost or a private LAN IP.
    """
    base = os.environ.get('FRONTEND_PUBLIC_URL') or getattr(settings, 'FRONTEND_PUBLIC_URL', '')
    base = (base or '').strip().rstrip('/')
    return base or None


class TableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.filter(is_active=True)
    serializer_class = RestaurantTableSerializer
    permission_classes = [IsManagerOrReadOnly]

    def get_object(self):
        # Accept either numeric pk or table_number for detail actions (e.g. generate_qr)
        lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
        lookup_value = self.kwargs.get(lookup_url_kwarg)
        if lookup_value is not None:
            qs = self.filter_queryset(self.get_queryset())
            # try pk first
            try:
                obj = qs.get(pk=lookup_value)
            except Exception:
                obj = None
            if obj is None:
                obj = qs.filter(table_number__iexact=str(lookup_value)).first()
            if obj is not None:
                self.check_object_permissions(self.request, obj)
                return obj
        return super().get_object()

    def perform_create(self, serializer):
        table = serializer.save()
        # Preserve existing QR mappings: only generate if missing
        if not table.qr_code_image:
            try:
                self._generate_table_qr(table)
            except ValueError as exc:
                raise ValidationError({'detail': str(exc)})

    def _generate_table_qr(self, table):
        """Generates and saves QR code using Python qrcode library."""
        frontend_url = _get_frontend_url()
        if not frontend_url:
            raise ValueError('FRONTEND_PUBLIC_URL is not configured. Set it to the public frontend URL before generating table QR codes.')

        qr_target_url = f"{frontend_url}/?table={table.table_number}"

        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=4,
        )
        qr.add_data(qr_target_url)
        qr.make(fit=True)

        img = qr.make_image(fill_color="#78350F", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')

        file_name = f"qr_table_{table.table_number.lower().replace('-', '_')}.png"
        table.qr_code_image.save(file_name, ContentFile(buffer.getvalue()), save=True)

    @action(detail=True, methods=['post', 'get'])
    def generate_qr(self, request, pk=None):
        table = self.get_object()
        frontend_url = _get_frontend_url()
        if not frontend_url:
            return Response(
                {'detail': 'FRONTEND_PUBLIC_URL is not configured. Set it to the public frontend URL before generating table QR codes.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        # Regenerate only when explicitly requested for this action
        self._generate_table_qr(table)
        qr_target_url = f"{frontend_url}/?table={table.table_number}"
        return Response({
            "table_number": table.table_number,
            "qr_target_url": qr_target_url,
            "qr_code_image": request.build_absolute_uri(table.qr_code_image.url) if table.qr_code_image else None
        }, status=status.HTTP_200_OK)
