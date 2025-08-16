from django.shortcuts import render
from django.http import HttpResponse

def home(request):
	return HttpResponse("<h1>Welcome to the Vitals7App Backend!</h1>")
